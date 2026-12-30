// Illustrations for the three "how it works" steps: wide scenes for larger screens, simpler ones for phones.
// Decorative. Flat fills only: gradients need ids, and an id inside the hidden (phone or desktop) copy would not paint.
const BLUE = '#1d5fe0';
const NAVY = '#0f2a6b';
const ORANGE = '#ff7a1a';
const GROUND = '#e4eefd';

function Barcode({ x, y, h = 10 }) {
  return (
    <g fill={NAVY}>
      {[[0, 2], [3, 1], [5, 3], [9.5, 1], [12, 2], [15.5, 1], [18, 3], [22.5, 1.5], [25.5, 1], [28, 2]].map(([dx, w]) => (
        <rect key={dx} x={x + dx} y={y} width={w} height={h} />
      ))}
    </g>
  );
}

// A taped cardboard box, about 100 x 104 before scaling.
function Parcel({ x, y, s = 1, label }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 20 58 36v68L0 86z" fill="#e8ab68" />
      <path d="m58 36 42-20v66l-42 22z" fill="#cd8b48" />
      <path d="M0 20 44 0l56 16-42 20z" fill="#f6c88f" />
      <path d="m22 26 43-20 14 4-43 20v15l-14-4z" fill="#c9823c" />
      {label && (
        <g transform="matrix(.88 -.44 0 1 65 58)">
          <rect width="31" height="22" rx="1.5" fill="#fff" />
          <path d="M4 5h15" stroke="#9fb6dc" strokeWidth="2" />
          <g transform="translate(4 9) scale(.76 1)"><Barcode x={0} y={0} h={9} /></g>
        </g>
      )}
      {!label && (
        <path d="M70 82V69m-4 5 4-5 4 3M82 76V63m-4 5 4-5 4 3" fill="none" stroke="#6b431c" strokeWidth="2.5" />
      )}
    </g>
  );
}

function Clipboard({ x, y, rotate = 0, tick = ORANGE, clip = BLUE }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <rect x="-5" y="5" width="100" height="126" rx="9" fill="#123f9e" />
      <rect width="100" height="126" rx="9" fill={BLUE} />
      <rect x="8" y="10" width="84" height="108" rx="4" fill="#fff" />
      <path d="M43 0a7 7 0 0 1 14 0" fill="none" stroke={clip} strokeWidth="6" />
      <path d="M26 16V7a6 6 0 0 1 6-6h36a6 6 0 0 1 6 6v9z" fill={clip} />
      {[34, 60, 86].map((cy) => (
        <g key={cy}>
          <rect x="16" y={cy - 7} width="15" height="15" rx="3" fill={tick} />
          <path d={`m19.5 ${cy + 0.5} 3 3 5.5-6`} fill="none" stroke="#fff" strokeWidth="2.5" />
          <path d={`M39 ${cy - 3}h42M39 ${cy + 5}h28`} stroke="#a9c3ee" strokeWidth="3" />
        </g>
      ))}
    </g>
  );
}

function ShippingLabel({ x, y, rotate = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <rect x="2" y="3" width="68" height="66" rx="6" fill="#c5d8f5" />
      <rect width="68" height="66" rx="6" fill="#fff" stroke="#d5e2f6" />
      <path d="M10 13h34M10 22h48M10 31h26" stroke="#a9c3ee" strokeWidth="3" />
      <g transform="translate(10 40) scale(1.55 1)"><Barcode x={0} y={0} h={18} /></g>
    </g>
  );
}

function Calendar({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="m82 6 26 74-18 4z" fill="#123f9e" />
      <path d="M12 0 88 6 80 86 0 78z" fill="#fff" stroke="#d5e2f6" />
      <path d="M12 0 88 6 86 27 9 20z" fill={BLUE} />
      {[24, 42, 60, 77].map((cx, i) => (
        <path key={cx} d={`M${cx} ${7 + i * 1.4}v-9a4 4 0 0 1 7 0`} fill="none" stroke="#6d83ab" strokeWidth="2.5" />
      ))}
      <g transform="matrix(1 .09 -.1 1 14 29)" fill="#cfdff8">
        {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={c * 16} y={r * 14} width="11" height="9" rx="1.5" />))}
      </g>
      <circle cx="58" cy="60" r="13" fill={ORANGE} />
      <path d="m52 60 4.5 4.5 8-9" fill="none" stroke="#fff" strokeWidth="3.5" />
    </g>
  );
}

function Pin({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0c-10-14-18-22-18-33a18 18 0 0 1 36 0c0 11-8 19-18 33z" fill={ORANGE} />
      <circle cy="-33" r="7.5" fill="#fff" />
    </g>
  );
}

const SCENES = {
  1: () => (
    <>
      <ellipse cx="145" cy="156" rx="132" ry="26" fill={GROUND} />
      <Parcel x={128} y={46} s={1.05} />
      <Clipboard x={42} y={30} rotate={-7} />
      <ShippingLabel x={128} y={100} rotate={-12} />
    </>
  ),
  2: () => (
    <>
      <ellipse cx="145" cy="156" rx="136" ry="26" fill={GROUND} />
      <Parcel x={70} y={14} s={1.28} label />
      <Parcel x={26} y={84} s={0.86} label />
      <Calendar x={156} y={82} />
    </>
  ),
  3: () => (
    <>
      <ellipse cx="145" cy="160" rx="128" ry="22" fill={GROUND} />
      <g transform="matrix(.94 .3 -.86 .4 136 58)">
        <rect x="6" y="14" width="158" height="146" rx="14" fill="#a9c3ee" />
        <rect width="158" height="146" rx="14" fill="#f4f8ff" />
        <g fill="#cfe0fa">
          <path d="M12 8h30v36H8V14a6 6 0 0 1 4-6zM50 8h44v36H50zM102 8h42a6 6 0 0 1 6 6v30h-48z" />
          <path d="M8 52h34v42H8zM50 52h44v42H50zM102 52h48v42h-48z" />
          <path d="M8 102h34v36H14a6 6 0 0 1-6-6zM50 102h44v36H50zM102 102h48v30a6 6 0 0 1-6 6h-42z" />
        </g>
      </g>
      <path d="M196 62c42 18 48 34 14 52-22 12-42 18-66 32" fill="none" stroke={BLUE} strokeWidth="4" />
      <circle cx="142" cy="147" r="6" fill="#fff" stroke={BLUE} strokeWidth="4" />
      <Parcel x={88} y={36} s={0.95} label />
      <circle cx="196" cy="62" r="5" fill={BLUE} />
      <Pin x={196} y={60} s={1.05} />
    </>
  ),
};

const PHONE_SCENES = {
  1: () => (
    <>
      <ellipse cx="78" cy="102" rx="72" ry="13" fill={GROUND} />
      <g transform="translate(30 10) scale(.76)"><Clipboard x={0} y={0} tick={BLUE} clip={ORANGE} /></g>
      <g transform="translate(86 60) scale(.76)"><ShippingLabel x={0} y={0} rotate={-8} /></g>
    </>
  ),
  2: () => (
    <>
      <ellipse cx="78" cy="102" rx="72" ry="13" fill={GROUND} />
      <Parcel x={26} y={10} s={0.96} />
      <path d="m126 20 5-13M133 28l12-10M137 38l14-3" stroke={ORANGE} strokeWidth="3.5" />
      <circle cx="116" cy="88" r="18" fill={BLUE} stroke="#fff" strokeWidth="3" />
      <path d="m108 88 6 6 11-12" fill="none" stroke="#fff" strokeWidth="4" />
    </>
  ),
  3: () => (
    <>
      <path d="m20 50 30-8v56L4 110z" fill="#dce9fd" />
      <path d="m50 42 30 8v58l-30-10z" fill="#bfd6f9" />
      <path d="m80 50 30-8v56l-30 10z" fill="#dce9fd" />
      <path d="m110 42 28 8 18 60-46-12z" fill="#bfd6f9" />
      <path d="M26 88c14-12 24 2 36-6 8-6 10-10 17-13" fill="none" stroke={BLUE} strokeWidth="3.5" strokeDasharray="1 7" />
      <Parcel x={98} y={62} s={0.42} />
      <Pin x={80} y={64} s={1.05} />
    </>
  ),
};

export default function StepArt({ step, phone = false, className = '' }) {
  const Scene = (phone ? PHONE_SCENES : SCENES)[step];
  return (
    <svg viewBox={phone ? '0 0 160 118' : '0 0 290 184'} fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" className={className}>
      <Scene />
    </svg>
  );
}

/** Dashed hop with a pin, drawn between two steps. */
export function StepConnector({ className = '' }) {
  return (
    <svg viewBox="0 0 180 60" fill="none" aria-hidden="true" focusable="false" className={className}>
      <path d="M4 54C50 18 122 14 176 54" stroke="#4f9ff0" strokeWidth="2.5" strokeDasharray="8 7" strokeLinecap="round" />
      <Pin x={90} y={28} s={0.5} />
    </svg>
  );
}
