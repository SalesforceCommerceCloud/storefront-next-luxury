/**
 * Copyright 2026 Salesforce, Inc.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import { afterEach, expect, it, vi } from 'vitest';
import { createLoaderArgs, ROUTE_PATTERN } from '@/lib/test-utils';
import { loader } from './_app.appointments';

vi.mock('@salesforce/storefront-next-runtime/config', async (original) => ({
    ...(await original<typeof import('@salesforce/storefront-next-runtime/config')>()),
    getConfig: () => ({}),
}));
vi.mock('@/middlewares/auth.server', () => ({ getAuth: () => ({ userType: 'guest' }) }));
vi.mock('@/lib/logger.server', () => ({ getLogger: () => ({ warn: vi.fn() }) }));
vi.mock('@/lib/url.server', async (original) => ({
    ...(await original<typeof import('@/lib/url.server')>()),
    buildUrlFromContext: () => '/login',
}));

afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
});

it('removes the known document base from an appointment return target', async () => {
    vi.stubGlobal('window', undefined);
    vi.stubEnv('MRT_ENV_BASE_PATH', '/global');
    const request = new Request('https://shop.example/global/global/en-GB/appointments?territory=1');
    try {
        await loader(createLoaderArgs(request, {} as never, { pattern: ROUTE_PATTERN }));
        throw new Error('Expected redirect');
    } catch (response) {
        expect(response).toBeInstanceOf(Response);
        expect(new URL((response as Response).headers.get('Location') ?? '').searchParams.get('returnUrl')).toBe(
            '/global/en-GB/appointments?territory=1'
        );
    }
});
