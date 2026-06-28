import { useState } from 'react'
import { withAuthCheck } from '@/utils/authWrapper'
import { getSocietyUsers } from '@/app/server/actions/societyUser'

export function useSocietyUsers() {
    const [users, setUsers] = useState([])
    const [pagination, setPagination] = useState({})
    const [loading, setLoading] = useState(false)
    const [fetched, setFetched] = useState(false)

    async function fetchUsers(societyId, search = '', page = 1, limit = 10, sortBy = '', sortOrder = '') {
        if (!societyId) return
        setLoading(true)
        try {
            const params = { society_id: societyId, search, page, limit, sortBy, sortOrder }
            const res = await withAuthCheck(() => getSocietyUsers(params))
            if (!res) return
            const { users: rawUsers = [], pagination: pg = {} } = res.data || {}
            const mappedUsers = rawUsers.map(u => ({
                id: u.id,
                society_id: u.society_id,
                society_role_id: u.society_role_id,
                name: u.name || '',
                email: u.email || '',
                phone: u.phone || '',
                status: u.status || '',
                profile_image: u.profile_image || null,
                role: u.role || null
            }))
            setUsers(mappedUsers)
            setPagination(pg)
            setFetched(true)
        } finally {
            setLoading(false)
        }
    }

    return { users, pagination, loading, fetched, fetchUsers }
}
