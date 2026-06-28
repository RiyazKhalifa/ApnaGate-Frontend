import { useState } from 'react'
import { withAuthCheck } from '@/utils/authWrapper'
import { getTowers } from '@/app/server/actions/tower'

export function useTowers() {
    const [towers, setTowers] = useState([])
    const [pagination, setPagination] = useState({})
    const [loading, setLoading] = useState(false)
    const [fetched, setFetched] = useState(false)

    async function fetchTowers(societyId, blockId = '', search = '', page = 1, limit = 10, sortBy = '', sortOrder = '') {
        if (!societyId) return
        setLoading(true)
        try {
            const params = { society_id: societyId, search, page, limit, sortBy, sortOrder }
            if (blockId) params.block_id = blockId

            const res = await withAuthCheck(() => getTowers(params))
            if (!res) return
            const { towers: rawTowers = [], pagination: pg = {} } = res.data || {}
            setTowers(rawTowers)
            setPagination(pg)
            setFetched(true)
        } finally {
            setLoading(false)
        }
    }

    return { towers, pagination, loading, fetched, fetchTowers }
}
