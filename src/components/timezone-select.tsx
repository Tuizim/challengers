const ZONES = [
  ["America/Sao_Paulo", "Brasília (BRT)"],
  ["America/Manaus", "Manaus (AMT)"],
  ["America/Cuiaba", "Cuiabá"],
  ["America/Belem", "Belém"],
  ["America/Fortaleza", "Fortaleza"],
  ["America/Recife", "Recife"],
  ["America/Rio_Branco", "Rio Branco"],
  ["America/Noronha", "Fernando de Noronha"],
  ["Europe/Lisbon", "Lisboa"],
  ["America/New_York", "Nova York"],
  ["UTC", "UTC"],
];
export function TimezoneSelect({ defaultValue = "America/Sao_Paulo", disabled }: { defaultValue?: string; disabled?: boolean }) {
  const list = ZONES.some(([z]) => z === defaultValue) ? ZONES : [[defaultValue, defaultValue], ...ZONES];
  return (
    <select name="timezone" className="input" defaultValue={defaultValue} disabled={disabled}>
      {list.map(([z, l]) => (
        <option key={z} value={z}>{l}</option>
      ))}
    </select>
  );
}
