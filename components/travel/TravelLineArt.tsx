export interface LineArtProps {
  size?: number;
  className?: string;
}

/**
 * Foguete técnico em line-art geométrico na mesma linguagem visual da logo do Cosmos:
 * traço fino uniforme em branco-gelo (#EEF2F6) com único detalhe funcional em âmbar (#E5953A).
 */
export function RocketLineArt({ size = 44, className }: LineArtProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Fuselagem principal inclinada em trajetória ascendente */}
      <g transform="rotate(38 24 24)">
        <path
          d="M24 6C28.2 11.2 30 17.5 30 25V32H18V25C18 17.5 19.8 11.2 24 6Z"
          stroke="#EEF2F6"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Aletas laterais geométricas */}
        <path
          d="M18 25L12.5 31.5V34H18"
          stroke="#EEF2F6"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M30 25L35.5 31.5V34H30"
          stroke="#EEF2F6"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Escotilha circular */}
        <circle cx="24" cy="19" r="2.75" stroke="#EEF2F6" strokeWidth="1.4" />
        {/* Único detalhe em âmbar: vetor discreto de propulsão */}
        <path
          d="M21 35.5L24 41.5L27 35.5"
          stroke="#E5953A"
          strokeWidth="1.6"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </g>
    </svg>
  );
}

/**
 * Astronauta guia em line-art minimalista (estático por padrão),
 * acompanhando curiosidades verificadas da base de conhecimento.
 */
export function AstronautLineArt({ size = 44, className }: LineArtProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Capacete */}
      <circle cx="24" cy="15.5" r="7.5" stroke="#EEF2F6" strokeWidth="1.5" />
      {/* Visor em âmbar discreto */}
      <rect
        x="19.5"
        y="12.75"
        width="9"
        height="5.2"
        rx="2.4"
        stroke="#E5953A"
        strokeWidth="1.4"
      />
      {/* Antena lateral */}
      <path
        d="M31.5 14H34V9.5"
        stroke="#EEF2F6"
        strokeWidth="1.3"
        strokeLinecap="square"
      />
      {/* Traje / torso */}
      <path
        d="M15.5 27.5C15.5 24.8 17.7 23 20.5 23H27.5C30.3 23 32.5 24.8 32.5 27.5V36.5H15.5V27.5Z"
        stroke="#EEF2F6"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Módulo peitoral de telemetria */}
      <rect
        x="20.5"
        y="26.5"
        width="7"
        height="4.5"
        stroke="#EEF2F6"
        strokeWidth="1.25"
      />
      {/* Braços */}
      <path
        d="M15.5 26.5L11.5 32.5"
        stroke="#EEF2F6"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M32.5 26.5L36.5 32.5"
        stroke="#EEF2F6"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Base das pernas */}
      <path
        d="M20 36.5V42M28 36.5V42"
        stroke="#EEF2F6"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  );
}
