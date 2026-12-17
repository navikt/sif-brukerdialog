import { afterEach, describe, expect, it, vi } from 'vitest';

import { decoratorLocaleUtils } from '../decoratorLocaleUtils';

describe('Språkvalg', () => {
    afterEach(() => vi.restoreAllMocks());

    it('bruker bokmål når sessionStorage er blokkert', () => {
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new DOMException('Lagring er blokkert', 'SecurityError');
        });

        expect(decoratorLocaleUtils.getLocaleFromSessionStorage()).toBe('nb');
    });

    it('fortsetter uten feil når sessionStorage ikke kan lagre språket', () => {
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new DOMException('Lagring er blokkert', 'SecurityError');
        });

        expect(() => decoratorLocaleUtils.setLocaleInSessionStorage('nn')).not.toThrow();
    });
});
