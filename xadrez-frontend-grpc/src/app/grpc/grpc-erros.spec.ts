import { Code, ConnectError } from '@connectrpc/connect';
import { describe, expect, it } from 'vitest';
import { sessaoPerdida } from './grpc-erros';

describe('sessaoPerdida', () => {
  it('NOT_FOUND e PERMISSION_DENIED indicam servidor reiniciado', () => {
    expect(sessaoPerdida(new ConnectError('x', Code.NotFound))).toBe(true);
    expect(sessaoPerdida(new ConnectError('x', Code.PermissionDenied))).toBe(true);
  });
  it('falha de rede ou jogada fora da vez não apagam a sessão', () => {
    expect(sessaoPerdida(new ConnectError('x', Code.Unavailable))).toBe(false);
    expect(sessaoPerdida(new ConnectError('x', Code.FailedPrecondition))).toBe(false);
    expect(sessaoPerdida(new Error('Failed to fetch'))).toBe(false);
  });
});
