// Vite emits these files as local URLs. Only the selected runtime is fetched after consent.
import simdScript from '@mediapipe/tasks-vision/vision_wasm_internal.js?url'
import simdWasm from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url'
import basicScript from '@mediapipe/tasks-vision/vision_wasm_nosimd_internal.js?url'
import basicWasm from '@mediapipe/tasks-vision/vision_wasm_nosimd_internal.wasm?url'
import handModel from 'ptmaker-vision-models/hand_landmarker.task?url'

async function loadDetector(signal) {
  const { FilesetResolver, HandLandmarker } = await import('@mediapipe/tasks-vision')
  const simd = await FilesetResolver.isSimdSupported()
  const response = await fetch(handModel, {
    signal,
    integrity: 'sha256-+8KjAIDDxVcJO13fwzRpgTLrNBBEzO4yLM+LzzYHzeE=',
  })
  if (!response.ok) throw new Error('手势模型加载失败，请稍后重试。')
  const modelAssetBuffer = new Uint8Array(await response.arrayBuffer())
  signal.throwIfAborted()
  return HandLandmarker.createFromOptions(
    {
      wasmLoaderPath: simd ? simdScript : basicScript,
      wasmBinaryPath: simd ? simdWasm : basicWasm,
    },
    {
      runningMode: 'VIDEO',
      baseOptions: { modelAssetBuffer, delegate: 'CPU' },
      numHands: 1,
      minHandDetectionConfidence: 0.6,
    },
  )
}

// 用三维关节间的相对距离判断手型，不依赖左右手、手掌方向或镜头距离。
function classify(hand) {
  if (!hand) return null
  const distance = (a, b) => {
    const p = hand[a]
    const q = hand[b]
    return Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z)
  }
  const reach = [8, 12, 16, 20].map((tip) => distance(0, tip) / distance(0, tip - 2))
  const palm = distance(0, 9)
  // 四指弯曲时另外确认拇指贴近掌心，排除竖拇指。
  if (reach.every((ratio) => ratio < 1.08)) return distance(4, 9) < palm * 0.7 ? 'fist' : null
  const gap = distance(4, 8) / palm
  if (gap < 0.36) return 'pinch'
  if (gap > 0.52 && reach.filter((ratio) => ratio > 1.16).length >= 3) return 'open'
  return null
}

/** 在用户点击后启动。取消 signal 会关闭摄像头，启动完成后的设备错误通过 onError 通知。 */
export async function startHandGesture(onGesture, signal, onError) {
  signal.throwIfAborted()
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
    throw new Error('摄像头需要 HTTPS 或 localhost，请使用安全地址，或用鼠标、触屏操作。')
  }
  const life = new AbortController()
  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  let detector, frame, timeout, rejectStart
  let started = false

  function stop(error) {
    if (life.signal.aborted) return
    life.abort()
    clearTimeout(timeout)
    cancelAnimationFrame(frame)
    video.pause()
    video.srcObject?.getTracks().forEach((track) => track.stop())
    video.srcObject = null
    detector?.close()
    if (!started) rejectStart(error)
    else if (!signal.aborted) onError?.(error)
  }

  // 连续三帧稳定后只发送一次，避免捏合持续触发或过渡手型误触。
  let candidate,
    lastGesture,
    count = 0
  let previousTime = -1,
    lastFrame = -100
  function tick(now) {
    if (life.signal.aborted) return
    frame = requestAnimationFrame(tick)
    if (now - lastFrame < 75 || video.readyState < 2 || video.currentTime === previousTime) return
    lastFrame = now
    previousTime = video.currentTime
    let result
    try {
      result = detector.detectForVideo(video, now)
    } catch {
      stop(new Error('手势识别中断，请重新开启或用鼠标、触屏操作。'))
      return
    }
    const gesture = classify(result.worldLandmarks[0])
    count = gesture === candidate ? count + 1 : 1
    candidate = gesture
    if (count >= 3 && gesture !== lastGesture) {
      lastGesture = gesture
      if (gesture) onGesture(gesture)
    }
  }

  async function begin() {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false,
    })
    // 浏览器的授权弹窗无法中途取消，迟到的流也必须立即释放。
    if (life.signal.aborted) {
      stream.getTracks().forEach((track) => track.stop())
      return
    }
    const ended = () => stop(new Error('摄像头连接已断开，请重新开启。'))
    stream.getVideoTracks()[0].addEventListener('ended', ended, { signal: life.signal })
    video.srcObject = stream
    clearTimeout(timeout)
    timeout = setTimeout(() => stop(new Error('手势加载超时，请检查网络或改用触屏操作。')), 35000)
    await video.play()
    if (life.signal.aborted) return
    const model = await loadDetector(life.signal)
    if (life.signal.aborted) {
      model.close()
      return
    }
    detector = model
    clearTimeout(timeout)
    frame = requestAnimationFrame(tick)
    started = true
  }

  return new Promise((resolve, reject) => {
    rejectStart = reject
    signal.addEventListener('abort', () => stop(signal.reason), { signal: life.signal })
    timeout = setTimeout(() => stop(new Error('等待摄像头授权超时，请重新开启。')), 30000)
    begin().then(resolve, (error) => {
      if (error.name === 'NotAllowedError') {
        stop(new Error('未获摄像头权限。可在浏览器设置中允许访问，或继续用触屏操作。'))
      } else if (!video.srcObject) {
        stop(new Error('未找到可用的摄像头，请检查设备是否被占用。'))
      } else {
        stop(
          new Error(
            error.message?.includes('手势')
              ? error.message
              : '手势启动失败，请检查网络或改用鼠标、触屏操作。',
          ),
        )
      }
    })
  })
}
