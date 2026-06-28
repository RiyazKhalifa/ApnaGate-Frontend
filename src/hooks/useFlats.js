import { useState } from 'react'
import { withAuthCheck } from '@/utils/authWrapper'
import { getFlats } from '@/app/server/actions/flat'

export function useFlats() {
    const [flats, setFlats] = useState([])
    const [pagination, setPagination] = useState({})
    const [loading, setLoading] = useState(false)
    const [fetched, setFetched] = useState(false)

    async function fetchFlats(societyId, blockId = '', towerId = '', floorId = '', search = '', page = 1, limit = 10, sortBy = '', sortOrder = '') {
        if (!societyId) return
        setLoading(true)
        try {
            const params = { society_id: societyId, search, page, limit, sortBy, sortOrder }
            if (blockId) params.block_id = blockId
            if (towerId) params.tower_id = towerId
            if (floorId) params.floor_id = floorId

            const res = await withAuthCheck(() => getFlats(params))
            if (!res) return
            const { flats: rawFlats = [], pagination: pg = {} } = res.data || {}
            setFlats(rawFlats)
            setPagination(pg)
            setFetched(true)
        } finally {
            setLoading(false)
        }
    }

    return { flats, pagination, loading, fetched, fetchFlats }
}
