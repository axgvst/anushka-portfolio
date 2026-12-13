import { useId } from 'react';

export function Artwork({ variant }: { variant: number }) {
  const id = useId();
  const grid = `${id}-grid`;
  const light = `${id}-light`;
  const compositions = [
    <>
      <circle cx="302" cy="103" r="58" fill="var(--art-light)" opacity=".85" />
      <path d="M78 260V148a121 121 0 0 1 242 0v112M96 260V148a103 103 0 0 1 206 0v112M114 260V148a85 85 0 0 1 170 0v112M132 260V148a67 67 0 0 1 134 0v112M150 260V148a49 49 0 0 1 98 0v112" />
      <path d="M35 204h410M35 220h410M199 16v228M360 54v190" opacity=".35" />
      <path d="M347 103h52m-26-26v52" />
    </>,
    <>
      <path d="M12 212 257 29m-233 218L312 29M83 247 373 29M141 247 431 29M198 247 484 31" opacity=".38" />
      <circle cx="228" cy="130" r="95" fill="var(--art-dark)" />
      <circle cx="228" cy="130" r="78" />
      <circle cx="228" cy="130" r="61" />
      <circle cx="228" cy="130" r="44" fill="var(--art-light)" opacity=".8" />
      <circle cx="289" cy="155" r="70" />
      <path d="M72 130h342M228 17v226" opacity=".47" />
      <circle cx="289" cy="155" r="4" fill="var(--art-light)" />
    </>,
    <>
      <path d="M21 203h438M21 66h438M91 34v200m298-200v200" opacity=".4" />
      <path d="M75 195 205 66h107L180 195Z" fill="var(--art-dark)" />
      <path d="m162 195 130-129h94L255 195Z" fill="var(--art-light)" fillOpacity=".2" />
      <path d="M205 66v129m26-129v129m27-129v129m27-129v129m27-129v129m27-129v129m27-129v129" opacity=".7" />
      <circle cx="339" cy="105" r="35" fill="var(--art-light)" />
      <path d="M339 60v90m-45-45h90" stroke="var(--art-dark)" opacity=".8" />
      <path d="m26 225 117-116h73" />
    </>,
    <>
      <circle cx="332" cy="123" r="54" fill="var(--art-light)" opacity=".74" />
      <path d="M112 45h194v176H112zM134 61h194v176H134zM156 77h194v176H156zM90 29h194v176H90z" />
      <path d="m90 29 66 48m128-48 66 48m-66 128 66 48m-260-48 66 48M90 205 284 29M156 77l194 176" opacity=".7" />
      <path d="M60 123h365m-93-91v197" opacity=".4" />
      <path d="M60 123h15m-7.5-7.5v15M417 123h15m-7.5-7.5v15" />
    </>,
    <>
      <path d="M104 57h272v146H104zM240 22v216M53 130h374" opacity=".4" />
      <circle cx="240" cy="130" r="77" />
      <circle cx="240" cy="130" r="47" fill="var(--art-light)" opacity=".82" />
      <path d="M41 174c79 0 115-110 199-110s120 110 199 110M41 192c79 0 115-110 199-110s120 110 199 110M41 86c79 0 115 110 199 110S360 86 439 86M41 68c79 0 115 110 199 110S360 68 439 68" />
      <path d="m240 105 25 25-25 25-25-25Z" stroke="var(--art-dark)" />
    </>,
  ];

  return (
    <svg className={`work-art art-${variant + 1}`} viewBox="0 0 480 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id={grid} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0v24" fill="none" stroke="var(--art-line)" strokeWidth=".55" opacity=".36" />
        </pattern>
        <radialGradient id={light} cx="62%" cy="35%" r="77%">
          <stop stopColor="var(--art-glow)" />
          <stop offset="1" stopColor="var(--art-dark)" />
        </radialGradient>
      </defs>
      <rect width="480" height="260" fill={`url(#${light})`} />
      <rect width="480" height="260" fill={`url(#${grid})`} />
      <g fill="none" stroke="var(--art-line)" strokeWidth=".85">{compositions[variant]}</g>
      <rect x="13" y="13" width="454" height="234" fill="none" stroke="var(--art-line)" strokeWidth=".7" opacity=".34" />
    </svg>
  );
}
