interface CinematicRaysProps {
  mode?: 'default' | 'celebration';
}

export default function CinematicRays({ mode = 'default' }: CinematicRaysProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Subtle drifting burgundy & gold atmospheric haze */}
      <div className="animate-aura-drift absolute left-1/2 top-[24%] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(167,25,61,0.18)_0%,rgba(54,10,25,0.22)_44%,transparent_72%)] blur-3xl sm:h-[780px] sm:w-[780px]" />

      {/* Left diagonal volumetric spotlight shaft */}
      <div
        className={`animate-ray-sway absolute -top-44 left-[6%] h-[138vh] w-[26vw] max-w-[360px] origin-top ${
          mode === 'celebration' ? 'opacity-58' : 'opacity-36'
        }`}
        style={{
          background:
            'linear-gradient(180deg, rgba(215,183,121,0.14) 0%, rgba(167,25,61,0.06) 44%, transparent 82%)',
          filter: 'blur(46px)',
        }}
      />

      {/* Right diagonal volumetric spotlight shaft */}
      <div
        className={`animate-ray-sway-reverse absolute -top-44 right-[8%] h-[132vh] w-[24vw] max-w-[330px] origin-top ${
          mode === 'celebration' ? 'opacity-52' : 'opacity-32'
        }`}
        style={{
          background:
            'linear-gradient(180deg, rgba(240,214,158,0.11) 0%, rgba(167,25,61,0.055) 42%, transparent 80%)',
          filter: 'blur(52px)',
        }}
      />

      {/* Slow rotating sunburst rays for Grand Finale */}
      {mode === 'celebration' && (
        <div
          className="animate-ray-rotate absolute left-1/2 top-1/2 h-[145vmax] w-[145vmax] opacity-[0.13]"
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0deg, rgba(215,183,121,0.42) 10deg, transparent 28deg, transparent 74deg, rgba(167,25,61,0.45) 90deg, transparent 112deg, transparent 168deg, rgba(248,224,168,0.34) 186deg, transparent 210deg, transparent 268deg, rgba(167,25,61,0.38) 284deg, transparent 308deg, transparent 360deg)',
            filter: 'blur(30px)',
          }}
        />
      )}

      {/* Subtle warm top cinema edge glint */}
      <div
        className="absolute inset-x-0 top-0 h-px opacity-25"
        style={{
          background:
            'linear-gradient(90deg, transparent 12%, rgba(215,183,121,0.9) 50%, transparent 88%)',
        }}
      />

      {/* Fine film grain */}
      <div className="film-grain absolute inset-0" />

      {/* Cinematic deep edge vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 84% 78% at 50% 48%, transparent 44%, rgba(8,6,9,0.82) 100%)',
        }}
      />
    </div>
  );
}
