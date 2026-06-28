import { useState } from 'react'
import { withAuthCheck } from '@/utils/authWrapper'
import { getFloors } from '@/app/server/actions/floor'

export function useFloors() {
    const [floors, setFloors] = useState([])
    const [pagination, setPagination] = useState({})
    const [loading, setLoading] = useState(false)
    const [fetched, setFetched] = useState(false)

    async function fetchFloors(societyId, blockId = '', towerId = '', search = '', page = 1, limit = 10, sortBy = '', sortOrder = '') {
        if (!societyId) return
        setLoading(true)
        try {
            const params = { society_id: societyId, search, page, limit, sortBy, sortOrder }
            if (blockId) params.block_id = blockId
            if (towerId) params.tower_id = towerId

            const res = await withAuthCheck(() => getFloors(params))
            if (!res) return
            const { floors: rawFloors = [], pagination: pg = {} } = res.data || {}
            setFloors(rawFloors)
            setPagination(pg)
            setFetched(true)
        } finally {
            setLoading(false)
        }
    }

    return { floors, pagination, loading, fetched, fetchFloors }
}
