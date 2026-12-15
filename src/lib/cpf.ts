export function normalizarCpfCompleto(valor: string) {
	const cpf = valor.trim();
	if (/^\d{11}$/.test(cpf)) return cpf;
	if (/^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(cpf)) return cpf.replace(/[.-]/g, "");
	return null;
}

export function mascararCpf(valor: string) {
	const texto = valor.trim();
	if (/^(?:\d{3}|@@@)\.@@@\.@@@-@@$/.test(texto)) return texto;
	const cpf = normalizarCpfCompleto(texto);
	return `${cpf?.slice(0, 3) ?? "@@@"}.@@@.@@@-@@`;
}
