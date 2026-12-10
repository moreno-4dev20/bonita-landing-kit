import Image from 'next/image';

export function Logo(): JSX.Element {
  return (
    <div className="flex items-center gap-2">
      <Image src="/symbol.svg" alt="Símbolo Bonita" width={40} height={40} priority />
      <span className="hidden font-heading text-xl font-bold text-bonita-green-700 sm:inline">
        Bonita
      </span>
    </div>
  );
}
