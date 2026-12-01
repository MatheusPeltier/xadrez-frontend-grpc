/**
 * Configuração da conexão com o servidor.
 *
 * O navegador NÃO fala com o servidor Java direto (porta 50040): ele fala gRPC-Web com o
 * proxy Envoy (porta 8080), e o Envoy repassa como gRPC nativo. Por isso o endereço aqui
 * é sempre o do Envoy.
 */
export const PORTA_ENVOY = 8080;

/** Portas em que o front roda com o servidor de desenvolvimento do Angular (npm start / ng serve). */
export const PORTAS_DE_DESENVOLVIMENTO = ['4200', '4300'];

/**
 * Endereço padrão do Envoy, escolhido pela porta em que a página foi aberta:
 * - Página nas portas de desenvolvimento (4200/4300): o Envoy está na mesma máquina, porta 8080.
 *     http://localhost:4200     -> http://localhost:8080
 *     http://192.168.0.10:4200  -> http://192.168.0.10:8080 (teste em duas máquinas)
 * - Qualquer outra porta (hospedagem, contêiner): o Envoy serve a página e o gRPC-Web no mesmo
 *     endereço, então o padrão é a própria origem da página (ex.: https://xadrez.onrender.com).
 * Dá para trocar na tela de entrada, em "Endereço do servidor".
 */
export function urlPadraoDoServidor(loc: Pick<Location, 'protocol' | 'hostname' | 'port' | 'origin'> | undefined = typeof location !== 'undefined' ? location : undefined): string {
  if (!loc || !loc.hostname) return `http://localhost:${PORTA_ENVOY}`;
  if (PORTAS_DE_DESENVOLVIMENTO.includes(loc.port)) return `http://${loc.hostname}:${PORTA_ENVOY}`;
  return loc.origin;
}

/** Tempo máximo de espera por resposta. Sem isso, uma chamada que o servidor não responde fica aberta para sempre. */
export const TIMEOUT_CONECTAR_MS = 5000;
export const TIMEOUT_JOGADA_MS = 5000;
export const TIMEOUT_ESTADO_MS = 3000;

/** O servidor não avisa nada sozinho (não há streaming): o front consulta o estado neste intervalo. */
export const INTERVALO_POLLING_MS = 1000;
/** Depois de um erro na consulta, espera isto antes de tentar de novo. */
export const ESPERA_APOS_ERRO_MS = 2000;
