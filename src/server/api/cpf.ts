import { z } from "zod";
import { normalizarCpfCompleto } from "~/lib/cpf";

export const cpfBusca = z
	.string()
	.trim()
	.max(14)
	.transform((valor, ctx) => {
		const cpf = normalizarCpfCompleto(valor);
		if (cpf) return cpf;
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: "Informe os 11 dígitos do CPF.",
		});
		return z.NEVER;
	});
