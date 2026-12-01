import { Injectable, signal } from '@angular/core';
import { type Client, createClient } from '@connectrpc/connect';
import { createGrpcWebTransport } from '@connectrpc/connect-web';
import { XadrezService } from '../gen/xadrez_pb';
import {
  TIMEOUT_CONECTAR_MS, TIMEOUT_ESTADO_MS, TIMEOUT_JOGADA_MS, urlPadraoDoServidor,
} from './grpc.config';

// Chave nova (v2): a antiga guardava só o endereço e fazia a página da hospedagem chamar um túnel já morto.
const CHAVE_URL = 'xadrez.urlServidor.v2';
const CHAVE_URL_ANTIGA = 'xadrez.urlServidor';

/**
 * Cliente gRPC-Web do XadrezService: um método para cada procedimento remoto do xadrez.proto.
 * Só faz as chamadas; quem guarda a sessão e interpreta as respostas é o PartidaOnlineService.
 */
@Injectable({ providedIn: 'root' })
export class XadrezGrpcService {
  /** Endereço do Envoy em uso. */
  readonly url = signal(lerUrlSalva() ?? urlPadraoDoServidor());
  private client: Client<typeof XadrezService> = criarCliente(this.url());

  /** Troca o endereço do Envoy (ex.: 'http://192.168.0.10:8080'). Vazio volta ao padrão. */
  definirUrl(url: string): void {
    const limpa = url.trim().replace(/\/+$/, '') || urlPadraoDoServidor();
    this.url.set(limpa);
    this.client = criarCliente(limpa);
    try { localStorage.setItem(CHAVE_URL, JSON.stringify({ pagina: origemDaPagina(), url: limpa })); } catch { /* armazenamento indisponível: segue sem lembrar */ }
  }

  /** ConectarJogador: `idJogador` vazio na 1ª vez; com o id salvo, o servidor trata como reconexão. */
  conectar(nomeJogador: string, idJogador = '') {
    return this.client.conectarJogador({ idJogador, nomeJogador }, { timeoutMs: TIMEOUT_CONECTAR_MS });
  }

  /** EnviarJogada: posições em texto, como "e2" e "e4". `promocao`: RAINHA, TORRE, BISPO ou CAVALO (vazio = sem promoção). */
  enviarJogada(idJogador: string, idPartida: string, origem: string, destino: string, promocao = '') {
    return this.client.enviarJogada(
      { idJogador, idPartida, posicaoOrigem: origem, posicaoDestino: destino, promocao },
      { timeoutMs: TIMEOUT_JOGADA_MS },
    );
  }

  /** ObterEstadoDoJogo: peças, turno e estado da partida, tudo em texto. */
  obterEstado(idPartida: string) {
    return this.client.obterEstadoDoJogo({ idPartida }, { timeoutMs: TIMEOUT_ESTADO_MS });
  }
}

function criarCliente(baseUrl: string): Client<typeof XadrezService> {
  return createClient(XadrezService, createGrpcWebTransport({ baseUrl }));
}

function origemDaPagina(): string {
  return typeof location !== 'undefined' ? location.origin : '';
}

/**
 * Endereço guardado pelo jogador neste navegador. Só vale se foi guardado a partir da MESMA página
 * (mesma origem): um endereço digitado em outro lugar, como um túnel que já caiu, é descartado.
 */
function lerUrlSalva(): string | null {
  try {
    localStorage.removeItem(CHAVE_URL_ANTIGA);
    const bruto = localStorage.getItem(CHAVE_URL);
    if (!bruto) return null;
    const salvo = JSON.parse(bruto) as { pagina?: string; url?: string };
    return salvo.pagina === origemDaPagina() && salvo.url ? salvo.url : null;
  } catch { return null; }
}
