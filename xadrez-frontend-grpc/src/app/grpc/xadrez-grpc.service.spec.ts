import { beforeEach, describe, expect, it, vi } from 'vitest';
import { XadrezGrpcService } from './xadrez-grpc.service';

describe('endereço guardado no navegador', () => {
  // o ambiente de teste (jsdom + Node novo) pode vir sem localStorage: usa um falso, em memória
  beforeEach(() => {
    const m = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, v),
      removeItem: (k: string) => void m.delete(k),
    });
  });

  it('endereço antigo (formato v1, de um túnel) é descartado e removido', () => {
    localStorage.setItem('xadrez.urlServidor', 'https://morto.trycloudflare.com');
    const s = new XadrezGrpcService();
    expect(s.url()).not.toContain('trycloudflare');
    expect(localStorage.getItem('xadrez.urlServidor')).toBeNull();
  });

  it('endereço guardado em outra página é descartado', () => {
    localStorage.setItem('xadrez.urlServidor.v2', JSON.stringify({ pagina: 'https://outra-pagina.example', url: 'https://x.example' }));
    expect(new XadrezGrpcService().url()).not.toBe('https://x.example');
  });

  it('endereço guardado pela mesma página é mantido', () => {
    const s = new XadrezGrpcService();
    s.definirUrl('http://10.0.0.5:8080/');
    expect(new XadrezGrpcService().url()).toBe('http://10.0.0.5:8080');
  });
});
