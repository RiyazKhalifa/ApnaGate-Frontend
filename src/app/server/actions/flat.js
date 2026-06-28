'use server'

import { getServerSession } from 'next-auth'
import { createApiClient } from '@/app/server/apiClient'
import { authOptions } from '@/libs/auth'

export async function getFlats(query = {}) {
    try {
        const session = await getServerSession(authOptions)
        const api = createApiClient({
            accessToken: session?.accessToken,
            refreshToken: session?.refreshToken,
        })

        const { data } = await api.get('/flats', { params: query })
        return data;
    } catch (err) {
        if (err.statusCode === 401) {
            return { data: null, sessionExpired: true, message: "Session expired. Please log in again." };
        }
        return err;
    }
}

export async function createFlat(payload) {
    try {
        const session = await getServerSession(authOptions)
        const api = createApiClient({
            accessToken: session?.accessToken,
            refreshToken: session?.refreshToken,
        })

        const { data } = await api.post('/flats', payload)
        return data;
    } catch (err) {
        if (err.statusCode === 401) {
            return { data: null, sessionExpired: true, message: "Session expired. Please log in again." };
        }
        return err;
    }
}

export async function viewFlatData(flatId) {
    try {
        const session = await getServerSession(authOptions)
        const api = createApiClient({
            accessToken: session?.accessToken,
            refreshToken: session?.refreshToken
        })

        const { data } = await api.get(`/flats/${flatId}`)
        return data
    } catch (err) {
        if (err.statusCode === 401) {
            return { data: null, sessionExpired: true, message: 'Session expired. Please log in again.' }
        }
        return err
    }
}

export async function updateFlat(flatId, payload) {
    try {
        const session = await getServerSession(authOptions)
        const api = createApiClient({
            accessToken: session?.accessToken,
            refreshToken: session?.refreshToken,
        })

        const { data } = await api.put(`/flats/${flatId}`, payload)
        return data;
    } catch (err) {
        if (err.statusCode === 401) {
            return { data: null, sessionExpired: true, message: "Session expired. Please log in again." };
        }
        return err;
    }
}

export async function deleteFlat(flatId) {
    try {
        const session = await getServerSession(authOptions)
        if (!session) {
            return { status: false, message: 'Unauthorized' }
        }
        const api = createApiClient({
            accessToken: session?.accessToken,
            refreshToken: session?.refreshToken,
        })

        const { data } = await api.delete(`/flats/${flatId}`)
        return data;
    } catch (err) {
        if (err.statusCode === 401) {
            return { data: null, sessionExpired: true, message: "Session expired. Please log in again." };
        }
        return err;
    }
}
