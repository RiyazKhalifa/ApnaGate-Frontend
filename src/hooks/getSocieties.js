import { useState } from 'react'
import { withAuthCheck } from '@/utils/authWrapper'
import { getSocietyData } from '@/app/server/actions/society'

export function useSocieties() {
    const [societies, setSocieties] = useState([])
    const [pagination, setPagination] = useState({})
    const [loading, setLoading] = useState(false)
    const [fetched, setFetched] = useState(false)

    async function fetchSocieties(search = '', page = 1, limit = 10, sortBy = '', sortOrder = '') {
        setLoading(true)
        try {
            const params = { search, page, limit, sortBy, sortOrder }
            const res = await withAuthCheck(() => getSocietyData(params))
            if (!res) return
            const { societies: rawSocieties = [], pagination: pg = {} } = res.data || {}
            const mappedSocieties = rawSocieties.map(s => ({
                id: s.id,
                name: s.name || '',
                name_ar: s.name_ar || '',
                registration_no: s.registration_no || '',
                email: s.email || '',
                phone: s.phone || '',
                address: s.address || '',
                city: s.city || '',
                district: s.district || '',
                state: s.state || '',
                country: s.country || '',
                zipcode: s.zipcode || '',
                logo: s.logo ? `${s.logo}?v=${new Date().getTime()}` : '',
                status: s.status?.toLowerCase() || 'pending'
            }))
            setSocieties(mappedSocieties)
            setPagination(pg)
            setFetched(true)
        } finally {
            setLoading(false)
        }
    }

    return { societies, pagination, loading, fetched, fetchSocieties }
}
