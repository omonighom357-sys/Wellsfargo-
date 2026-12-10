import React from 'react';

interface BrandMarkProps {
  onClick?: () => void;
  variant?: 'on-red' | 'on-light';
}

export const BrandMark: React.FC<BrandMarkProps> = ({ onClick, variant = 'on-red' }) => {
  const isLight = variant === 'on-light';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 sm:gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
        isLight ? 'text-[#171413]' : 'text-white'
      }`}
      aria-label="Wells Fargo Home"
    >
      <span
        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-[3px] grid place-items-center font-serif text-[6.5px] sm:text-[7px] leading-[1.05] font-bold tracking-[0.04em] text-center select-none shrink-0 ${
          isLight
            ? 'bg-[#D71E28] text-white'
            : 'bg-[#D71E28] text-white border border-white/85'
        }`}
      >
        WELLS
        <br />
        FARGO
      </span>
      <span className="font-serif text-[16px] sm:text-[21px] font-semibold tracking-[0.06em] sm:tracking-[0.08em] leading-none">
        WELLS FARGO
      </span>
    </button>
  );
};
