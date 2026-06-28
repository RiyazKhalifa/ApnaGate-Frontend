'use server'

import { getServerSession } from 'next-auth'
import { createApiClient } from '@/app/server/apiClient'
import { authOptions } from '@/libs/auth'

export async function getBlocks(query = {}) {
    try {
        const session = await getServerSession(authOptions)
        const api = createApiClient({
            accessToken: session?.accessToken,
            refreshToken: session?.refreshToken,
        })

        const { data } = await api.get('/blocks', { params: query })
        return data;
    } catch (err) {
        if (err.statusCode === 401) {
            return { data: null, sessionExpired: true, message: "Session expired. Please log in again." };
        }
        return err;
    }
}

export async function createBlock(payload) {
    try {
        const session = await getServerSession(authOptions)
        const api = createApiClient({
            accessToken: session?.accessToken,
            refreshToken: session?.refreshToken,
        })

        const { data } = await api.post('/blocks', payload)
        return data;
    } catch (err) {
        if (err.statusCode === 401) {
            return { data: null, sessionExpired: true, message: "Session expired. Please log in again." };
        }
        return err;
    }
}

export async function viewBlockData(blockId) {
    try {
        const session = await getServerSession(authOptions)
        const api = createApiClient({
            accessToken: session?.accessToken,
            refreshToken: session?.refreshToken
        })

        const { data } = await api.get(`/blocks/${blockId}`)
        return data
    } catch (err) {
        if (err.statusCode === 401) {
            return { data: null, sessionExpired: true, message: 'Session expired. Please log in again.' }
        }
        return err
    }
}

export async function updateBlock(blockId, payload) {
    try {
        const session = await getServerSession(authOptions)
        const api = createApiClient({
            accessToken: session?.accessToken,
            refreshToken: session?.refreshToken,
        })

        const { data } = await api.put(`/blocks/${blockId}`, payload)
        return data;
    } catch (err) {
        if (err.statusCode === 401) {
            return { data: null, sessionExpired: true, message: "Session expired. Please log in again." };
        }
        return err;
    }
}

export async function deleteBlock(blockId) {
    try {
        const session = await getServerSession(authOptions)
        if (!session) {
            return { status: false, message: 'Unauthorized' }
        }
        const api = createApiClient({
            accessToken: session?.accessToken,
            refreshToken: session?.refreshToken,
        })

        const { data } = await api.delete(`/blocks/${blockId}`)
        return data;
    } catch (err) {
        if (err.statusCode === 401) {
            return { data: null, sessionExpired: true, message: "Session expired. Please log in again." };
        }
        return err;
    }
}
