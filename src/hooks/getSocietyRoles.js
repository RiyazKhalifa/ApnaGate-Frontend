import { useState } from 'react'
import { withAuthCheck } from '@/utils/authWrapper'
import { getSocietyRoles } from '@/app/server/actions/societyRole'

export function useSocietyRoles() {
    const [roles, setRoles] = useState([])
    const [pagination, setPagination] = useState({})
    const [loading, setLoading] = useState(false)
    const [fetched, setFetched] = useState(false)

    async function fetchRoles(societyId, search = '', page = 1, limit = 10, sortBy = '', sortOrder = '') {
        if (!societyId) return
        setLoading(true)
        try {
            const params = { society_id: societyId, search, page, limit, sortBy, sortOrder }
            const res = await withAuthCheck(() => getSocietyRoles(params))
            if (!res) return
            const { roles: rawRoles = [], pagination: pg = {} } = res.data || {}
            const mappedRoles = rawRoles.map(u => ({
                id: u.id,
                society_id: u.society_id,
                name: u.name || '',
                name_ar: u.name_ar || '',
                description: u.description || '',
                status: u.status || ''
            }))
            setRoles(mappedRoles)
            setPagination(pg)
            setFetched(true)
        } finally {
            setLoading(false)
        }
    }

    return { roles, pagination, loading, fetched, fetchRoles }
}
