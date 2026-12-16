export const paints = ['red', 'yellow', 'blue']
export const labels = { red: '红色', yellow: '黄色', blue: '蓝色', orange: '橙色', green: '绿色', purple: '紫色' }

const combinations = {
  'red+yellow': 'orange',
  'blue+yellow': 'green',
  'blue+red': 'purple',
}

export function mix(a, b) {
  return a === b ? a : combinations[[a, b].sort().join('+')]
}
