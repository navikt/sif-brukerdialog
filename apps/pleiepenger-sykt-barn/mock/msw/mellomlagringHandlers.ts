import { http, HttpResponse } from 'msw/http';

export const getLocalStorageStore = (STORAGE_KEY: string) => ({
    get: () => {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
    },

    set: (state: any) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    },

    reset: () => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({}));
    },
});

export const getMellomlagringHandlers = (STORAGE_KEY: string, mellomlagringYtelsePath: string) => {
    const store = getLocalStorageStore(STORAGE_KEY);
    return [
        http.get(`**/${mellomlagringYtelsePath}`, () => HttpResponse.json(store.get())),
        http.put(`**/${mellomlagringYtelsePath}`, async ({ request }) => {
            const text = await request.text();
            const parsed = JSON.parse(text);
            store.set(parsed);
            return new HttpResponse(null, { status: 200 });
        }),
        http.post(`**/${mellomlagringYtelsePath}`, async ({ request }) => {
            const text = await request.text();
            const parsed = JSON.parse(text);
            store.set(parsed);
            return new HttpResponse(null, { status: 200 });
        }),
        http.delete(`**/${mellomlagringYtelsePath}`, async () => {
            store.reset();
            return new HttpResponse(null, { status: 200 });
        }),
    ];
};
