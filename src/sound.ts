let ctx: AudioContext | undefined
export function unlock() {
  try {
    ctx ??= new AudioContext()
    void ctx.resume().catch(() => {})
  } catch {}
}
export function sound(
  kind: 'spin' | 'stop' | 'gain' | 'loss' | 'finish',
  mute: boolean,
) {
  if (mute || !ctx || ctx.state !== 'running') return
  const notes =
    kind === 'spin'
      ? [360, 400, 430, 470, 500, 540]
      : kind === 'stop'
        ? [600]
        : kind === 'gain'
          ? [520, 660, 780]
          : kind === 'loss'
            ? [390, 310, 230]
            : [523, 659, 784, 1046]
  notes.forEach((freq, i) => {
    const t = ctx!.currentTime + (kind === 'spin' ? i * i * 0.041 : i * 0.105)
    const o = ctx!.createOscillator(),
      v = ctx!.createGain()
    o.type = 'triangle'
    o.frequency.value = freq
    v.gain.setValueAtTime(0.07, t)
    v.gain.exponentialRampToValueAtTime(0.001, t + 0.12)
    o.connect(v)
    v.connect(ctx!.destination)
    o.start(t)
    o.stop(t + 0.14)
  })
}
