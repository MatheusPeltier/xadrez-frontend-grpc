import { describe, expect, it } from 'vitest';
import { urlPadraoDoServidor } from './grpc.config';

const pagina = (protocol: string, hostname: string, port: string) => ({
  protocol, hostname, port, origin: `${protocol}//${hostname}${port ? ':' + port : ''}`,
});

describe('urlPadraoDoServidor', () => {
  it('desenvolvimento (4200): Envoy na 8080 da mesma máquina', () => {
    expect(urlPadraoDoServidor(pagina('http:', 'localhost', '4200'))).toBe('http://localhost:8080');
    expect(urlPadraoDoServidor(pagina('http:', '172.20.10.2', '4200'))).toBe('http://172.20.10.2:8080');
  });
  it('desenvolvimento para túnel (4300): Envoy na 8080', () => {
    expect(urlPadraoDoServidor(pagina('http:', 'localhost', '4300'))).toBe('http://localhost:8080');
  });
  it('hospedagem (https, porta padrão): a própria origem', () => {
    expect(urlPadraoDoServidor(pagina('https:', 'xadrez.onrender.com', ''))).toBe('https://xadrez.onrender.com');
  });
  it('contêiner local em outra porta: a própria origem', () => {
    expect(urlPadraoDoServidor(pagina('http:', 'localhost', '8088'))).toBe('http://localhost:8088');
  });
});
