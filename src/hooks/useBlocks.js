import { useState } from 'react'
import { withAuthCheck } from '@/utils/authWrapper'
import { getBlocks } from '@/app/server/actions/block'

export function useBlocks() {
    const [blocks, setBlocks] = useState([])
    const [pagination, setPagination] = useState({})
    const [loading, setLoading] = useState(false)
    const [fetched, setFetched] = useState(false)

    async function fetchBlocks(societyId, search = '', page = 1, limit = 10, sortBy = '', sortOrder = '') {
        if (!societyId) return
        setLoading(true)
        try {
            const params = { society_id: societyId, search, page, limit, sortBy, sortOrder }
            const res = await withAuthCheck(() => getBlocks(params))
            if (!res) return
            const { blocks: rawBlocks = [], pagination: pg = {} } = res.data || {}
            setBlocks(rawBlocks)
            setPagination(pg)
            setFetched(true)
        } finally {
            setLoading(false)
        }
    }

    return { blocks, pagination, loading, fetched, fetchBlocks }
}
