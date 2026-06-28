'use client'

import { useSocieties } from '@/hooks/getSocieties'
import Grid from '@mui/material/Grid2'
import SocietyListTable from './SocietyListTable'
import { useLoader } from '@/contexts/LoaderContext'
import TableSkeleton from '@/components/TableSkeleton'

const SocietyList = ({ addSociety, viewGetSocietyData, showEditRecords }) => {
    const { societies, pagination, loading, fetched, fetchSocieties } = useSocieties()
    const { setLoading } = useLoader()

    const refreshSocieties = async () => {
        fetchSocieties('', pagination.page, pagination.limit)
    }

    if (loading && !fetched) {
        return <TableSkeleton columns={6} rows={10} />
    }

    return (
        <Grid container spacing={6}>
            <Grid size={{ xs: 12 }}>
                <SocietyListTable
                    tableData={societies}
                    pagination={pagination}
                    setLoading={setLoading}
                    fetchSocieties={fetchSocieties}
                    refreshSocieties={refreshSocieties}
                    addedSociety={addSociety}
                    editSocietyData={viewGetSocietyData}
                    updateRecords={showEditRecords}
                />
            </Grid>
        </Grid>
    )
}

export default SocietyList
