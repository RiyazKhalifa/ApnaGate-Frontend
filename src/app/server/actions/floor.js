'use server'

import { getServerSession } from 'next-auth'
import { createApiClient } from '@/app/server/apiClient'
import { authOptions } from '@/libs/auth'

export async function getFloors(query = {}) {
    try {
        const session = await getServerSession(authOptions)
        const api = createApiClient({
            accessToken: session?.accessToken,
            refreshToken: session?.refreshToken,
        })

        const { data } = await api.get('/floors', { params: query })
        return data;
    } catch (err) {
        if (err.statusCode === 401) {
            return { data: null, sessionExpired: true, message: "Session expired. Please log in again." };
        }
        return err;
    }
}

export async function createFloor(payload) {
    try {
        const session = await getServerSession(authOptions)
        const api = createApiClient({
            accessToken: session?.accessToken,
            refreshToken: session?.refreshToken,
        })

        const { data } = await api.post('/floors', payload)
        return data;
    } catch (err) {
        if (err.statusCode === 401) {
            return { data: null, sessionExpired: true, message: "Session expired. Please log in again." };
        }
        return err;
    }
}

export async function viewFloorData(floorId) {
    try {
        const session = await getServerSession(authOptions)
        const api = createApiClient({
            accessToken: session?.accessToken,
            refreshToken: session?.refreshToken
        })

        const { data } = await api.get(`/floors/${floorId}`)
        return data
    } catch (err) {
        if (err.statusCode === 401) {
            return { data: null, sessionExpired: true, message: 'Session expired. Please log in again.' }
        }
        return err
    }
}

export async function updateFloor(floorId, payload) {
    try {
        const session = await getServerSession(authOptions)
        const api = createApiClient({
            accessToken: session?.accessToken,
            refreshToken: session?.refreshToken,
        })

        const { data } = await api.put(`/floors/${floorId}`, payload)
        return data;
    } catch (err) {
        if (err.statusCode === 401) {
            return { data: null, sessionExpired: true, message: "Session expired. Please log in again." };
        }
        return err;
    }
}

export async function deleteFloor(floorId) {
    try {
        const session = await getServerSession(authOptions)
        if (!session) {
            return { status: false, message: 'Unauthorized' }
        }
        const api = createApiClient({
            accessToken: session?.accessToken,
            refreshToken: session?.refreshToken,
        })

        const { data } = await api.delete(`/floors/${floorId}`)
        return data;
    } catch (err) {
        if (err.statusCode === 401) {
            return { data: null, sessionExpired: true, message: "Session expired. Please log in again." };
        }
        return err;
    }
}
