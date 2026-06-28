'use client'

import { useEffect, useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Card, CardHeader, Button, Typography, IconButton, MenuItem, Slide, Tooltip, Chip } from '@mui/material'
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable, getSortedRowModel } from '@tanstack/react-table'
import classnames from 'classnames'
import toast from 'react-hot-toast'
import { withAuthCheck } from '@/utils/authWrapper'

import { updateStatus, deleteRecord } from '@/app/server/actions/common'
import { createFlat, updateFlat, viewFlatData } from '@/app/server/actions/flat'
import { getBlocks } from '@/app/server/actions/block'
import { getTowers } from '@/app/server/actions/tower'
import { getFloors } from '@/app/server/actions/floor'
import { useFlats } from '@/hooks/useFlats'

import AddFlatDrawer from './AddFlatDrawer'
import TablePaginationComponent from '@components/TablePaginationComponent'
import DebouncedInput from '@components/DebouncedInput'
import CustomTextField from '@core/components/mui/TextField'
import CustomAvatar from '@core/components/mui/Avatar'
import DeleteConfirmationDialog from '@/components/DeleteConfirmationDialog'
import tableStyles from '@core/styles/table.module.css'
import Can from '@/libs/can'

const columnHelper = createColumnHelper()

const FlatListTable = ({ societyId, setLoading }) => {
    const { t } = useTranslation()

    const [addFlatOpen, setAddFlatOpen] = useState(false)
    const [editingFlat, setEditingFlat] = useState(null)
    const [rowSelection, setRowSelection] = useState({})
    const [deleteOpen, setDeleteOpen] = useState(false)
    const [selectedToDelete, setSelectedToDelete] = useState(null)
    const [globalFilter, setGlobalFilter] = useState('')
    const [selectedBlockId, setSelectedBlockId] = useState('')
    const [selectedTowerId, setSelectedTowerId] = useState('')
    const [selectedFloorId, setSelectedFloorId] = useState('')
    const [blocks, setBlocks] = useState([])
    const [towers, setTowers] = useState([])
    const [floors, setFloors] = useState([])
    const [sorting, setSorting] = useState([])

    const { flats, pagination, loading: flatsLoading, fetchFlats } = useFlats()

    const [tablePagination, setTablePagination] = useState({
        pageIndex: 0,
        pageSize: 10
    })

    useEffect(() => {
        if (flatsLoading !== undefined) {
            setLoading(flatsLoading)
        }
    }, [flatsLoading, setLoading])

    useEffect(() => {
        const fetchBlocksList = async () => {
            const res = await getBlocks({ society_id: societyId, limit: 100 })
            if (res?.status) {
                setBlocks(res.data.blocks || [])
            }
        }
        fetchBlocksList()
    }, [societyId])

    useEffect(() => {
        const fetchTowersList = async () => {
            const query = { society_id: societyId, limit: 100 }
            if (selectedBlockId) {
                query.block_id = selectedBlockId
            }
            const res = await getTowers(query)
            if (res?.status) {
                setTowers(res.data.towers || [])
            }
        }
        fetchTowersList()
    }, [selectedBlockId, societyId])

    useEffect(() => {
        const fetchFloorsList = async () => {
            const query = { society_id: societyId, limit: 100 }
            if (selectedTowerId) {
                query.tower_id = selectedTowerId
            }
            const res = await getFloors(query)
            if (res?.status) {
                setFloors(res.data.floors || [])
            }
        }
        fetchFloorsList()
    }, [selectedTowerId, societyId])

    const refreshFlats = () => {
        const sortBy = sorting.length > 0 ? sorting[0].id : ''
        const sortOrder = sorting.length > 0 ? (sorting[0].desc ? 'desc' : 'asc') : ''
        fetchFlats(societyId, selectedBlockId, selectedTowerId, selectedFloorId, globalFilter, tablePagination.pageIndex + 1, tablePagination.pageSize, sortBy, sortOrder)
    }

    useEffect(() => {
        refreshFlats()
    }, [societyId, selectedBlockId, selectedTowerId, selectedFloorId, globalFilter, sorting, tablePagination.pageIndex, tablePagination.pageSize])

    const handleOpenAddFlat = () => {
        setEditingFlat(null)
        setAddFlatOpen(true)
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const handleOpenEditFlat = async id => {
        setLoading(true)
        const result = await viewFlatData(id)
        if (result?.status) {
            setEditingFlat(result)
            setAddFlatOpen(true)
            window.scrollTo({ top: 0, behavior: 'smooth' })
        } else {
            toast.error(result?.message || t('errors.internal_error'))
        }
        setLoading(false)
    }

    const handleDeleteFlat = id => {
        setSelectedToDelete(id)
        setDeleteOpen(true)
    }

    const getStatusChip = status => {
        const lower = status?.toLowerCase()
        if (lower === 'occupied') {
            return <Chip label={t('occupied')} color='success' size='small' variant='tonal' />
        } else if (lower === 'vacant') {
            return <Chip label={t('vacant')} color='secondary' size='small' variant='tonal' />
        } else {
            return <Chip label={t('maintenance')} color='warning' size='small' variant='tonal' />
        }
    }

    const columns = useMemo(
        () => [
            columnHelper.accessor('flat_number', {
                header: t('flat_number'),
                cell: ({ row }) => (
                    <Typography color='text.primary' className='font-medium'>
                        {row.original.flat_number}
                    </Typography>
                )
            }),
            columnHelper.accessor('type', {
                header: t('type'),
                cell: ({ row }) => (
                    <Typography color='text.primary'>
                        {row.original.type}
                    </Typography>
                )
            }),
            columnHelper.accessor('block', {
                header: t('block'),
                cell: ({ row }) => (
                    <Typography color='text.secondary'>
                        {row.original.block?.name || 'N/A'}
                    </Typography>
                )
            }),
            columnHelper.accessor('tower', {
                header: t('tower'),
                cell: ({ row }) => (
                    <Typography color='text.secondary'>
                        {row.original.tower?.name || 'N/A'}
                    </Typography>
                )
            }),
            columnHelper.accessor('floor', {
                header: t('floor'),
                cell: ({ row }) => (
                    <Typography color='text.secondary'>
                        {row.original.floor?.floor_number ?? 'N/A'}
                    </Typography>
                )
            }),
            columnHelper.accessor('area', {
                header: t('area_sqft'),
                cell: ({ row }) => (
                    <Typography color='text.secondary'>
                        {row.original.area ? `${row.original.area} sqft` : 'N/A'}
                    </Typography>
                )
            }),
            columnHelper.accessor('status', {
                header: t('status'),
                cell: ({ row }) => getStatusChip(row.original.status)
            }),
            columnHelper.accessor('action', {
                header: t('action'),
                cell: ({ row }) => (
                    <div className='flex items-center gap-2'>
                        <Can permission='flat.update'>
                            <Tooltip title={t('edit')}>
                                <IconButton
                                    onClick={() => handleOpenEditFlat(row.original.id)}
                                >
                                    <i className='tabler-edit text-[22px] text-textSecondary' />
                                </IconButton>
                            </Tooltip>
                        </Can>
                        <Can permission='flat.delete'>
                            <Tooltip title={t('delete')}>
                                <IconButton
                                    onClick={() => handleDeleteFlat(row.original.id)}
                                >
                                    <i className='tabler-trash text-[22px] text-textSecondary' />
                                </IconButton>
                            </Tooltip>
                        </Can>
                    </div>
                ),
                enableSorting: false
            })
        ],
        [flats, t]
    )

    const table = useReactTable({
        data: flats,
        columns,
        state: { rowSelection, globalFilter, pagination: tablePagination, sorting },
        onRowSelectionChange: setRowSelection,
        onGlobalFilterChange: setGlobalFilter,
        onSortingChange: updater => {
            const newSorting = typeof updater === 'function' ? updater(sorting) : updater
            setSorting(newSorting)
            setTablePagination(prev => ({ ...prev, pageIndex: 0 }))
        },
        onPaginationChange: updater => {
            const newPagination = typeof updater === 'function' ? updater(tablePagination) : updater
            setTablePagination(newPagination)
        },
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        manualPagination: true,
        manualFiltering: true,
        manualSorting: true,
        pageCount: pagination.totalPages || 1,
        enableRowSelection: true
    })

    return (
        <>
            <Slide direction='down' in={addFlatOpen} mountOnEnter unmountOnExit>
                <div>
                    <AddFlatDrawer
                        open={addFlatOpen}
                        handleClose={() => {
                            setAddFlatOpen(false)
                            setEditingFlat(null)
                        }}
                        createFlat={createFlat}
                        updateFlat={updateFlat}
                        editedFlat={editingFlat}
                        blocks={blocks}
                        societyId={societyId}
                        refreshFlats={refreshFlats}
                        setLoading={setLoading}
                    />
                </div>
            </Slide>

            <Card>
                <CardHeader
                    className='pbe-4'
                    title={
                        <div className='flex items-center gap-3'>
                            <CustomAvatar color='primary' skin='light' variant='rounded' size={34}>
                                <i className='tabler-home text-[22px]' />
                            </CustomAvatar>
                            <Typography variant='h5' className='font-bold'>
                                {t('flats')}
                            </Typography>
                        </div>
                    }
                />
                <div className='flex justify-between flex-col md:flex-row items-start md:items-center p-6 border-bs gap-4'>
                    <div className='flex flex-wrap items-center gap-4'>
                        <CustomTextField
                            select
                            value={table.getState().pagination.pageSize}
                            onChange={e => table.setPageSize(Number(e.target.value))}
                        >
                            {[10, 25, 50].map(size => (
                                <MenuItem key={size} value={size}>
                                    {size}
                                </MenuItem>
                            ))}
                        </CustomTextField>

                        <CustomTextField
                            select
                            value={selectedBlockId}
                            onChange={e => {
                                setSelectedBlockId(e.target.value)
                                setSelectedTowerId('')
                                setSelectedFloorId('')
                                table.setPageIndex(0)
                            }}
                            className='w-[140px]'
                            SelectProps={{ displayEmpty: true }}
                        >
                            <MenuItem value=''>{t('filter_by_block')}</MenuItem>
                            {blocks.map(block => (
                                <MenuItem key={block.id} value={String(block.id)}>
                                    {block.name}
                                </MenuItem>
                            ))}
                        </CustomTextField>

                        <CustomTextField
                            select
                            value={selectedTowerId}
                            onChange={e => {
                                setSelectedTowerId(e.target.value)
                                setSelectedFloorId('')
                                table.setPageIndex(0)
                            }}
                            className='w-[140px]'
                            SelectProps={{ displayEmpty: true }}
                        >
                            <MenuItem value=''>{t('filter_by_tower')}</MenuItem>
                            {towers.map(tower => (
                                <MenuItem key={tower.id} value={String(tower.id)}>
                                    {tower.name}
                                </MenuItem>
                            ))}
                        </CustomTextField>

                        <CustomTextField
                            select
                            value={selectedFloorId}
                            onChange={e => {
                                setSelectedFloorId(e.target.value)
                                table.setPageIndex(0)
                            }}
                            className='w-[140px]'
                            SelectProps={{ displayEmpty: true }}
                        >
                            <MenuItem value=''>{t('filter_by_floor')}</MenuItem>
                            {floors.map(floor => (
                                <MenuItem key={floor.id} value={String(floor.id)}>
                                    {floor.floor_number}
                                </MenuItem>
                            ))}
                        </CustomTextField>
                    </div>
                    <div className='flex flex-col sm:flex-row gap-4'>
                        <DebouncedInput
                            value={globalFilter}
                            onChange={v => setGlobalFilter(String(v))}
                            placeholder={t('search_by_flat')}
                            className='is-full sm:is-[320px]'
                        />
                        <Can permission='flat.create'>
                            <Button
                                variant='contained'
                                startIcon={<i className='tabler-plus' />}
                                onClick={handleOpenAddFlat}
                            >
                                {t('add_new_flat')}
                            </Button>
                        </Can>
                    </div>
                </div>

                <div className='overflow-x-auto'>
                    <table className={tableStyles.table}>
                        <thead>
                            {table.getHeaderGroups().map(headerGroup => (
                                <tr key={headerGroup.id}>
                                    {headerGroup.headers.map(header => (
                                        <th key={header.id}>
                                            {header.isPlaceholder ? null : (
                                                <div
                                                    className={classnames({
                                                        'flex items-center gap-1 font-semibold': true,
                                                        'cursor-pointer select-none': header.column.getCanSort()
                                                    })}
                                                    onClick={header.column.getToggleSortingHandler()}
                                                >
                                                    {flexRender(header.column.columnDef.header, header.getContext())}
                                                    {header.column.getCanSort() && (
                                                        header.column.getIsSorted() ? (
                                                            header.column.getIsSorted() === 'asc' ?
                                                                <i className='tabler-chevron-up text-xl text-primary' /> :
                                                                <i className='tabler-chevron-down text-xl text-primary' />
                                                        ) : (
                                                            <i className='tabler-arrows-sort text-lg opacity-40' />
                                                        )
                                                    )}
                                                </div>
                                            )}
                                        </th>
                                    ))}
                                </tr>
                            ))}
                        </thead>
                        <tbody>
                            {table.getRowModel().rows.length === 0 ? (
                                <tr>
                                    <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                                        {t('no_data_available')}
                                    </td>
                                </tr>
                            ) : (
                                table.getRowModel().rows.map(row => (
                                    <tr key={row.id}>
                                        {row.getVisibleCells().map(cell => (
                                            <td key={cell.id}>
                                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <TablePaginationComponent table={table} pagination={pagination} />

                <DeleteConfirmationDialog
                    open={deleteOpen}
                    handleClose={() => setDeleteOpen(false)}
                    onConfirm={async () => {
                        setLoading(true)
                        const result = await withAuthCheck(() =>
                            deleteRecord({
                                module: 'flat',
                                id: selectedToDelete
                            })
                        )
                        if (result?.status) {
                            refreshFlats()
                            toast.success(result.message)
                        } else {
                            toast.error(result?.message || t('errors.internal_error'))
                        }
                        setLoading(false)
                    }}
                    title={t('delete_confirmation_title')}
                    message={t('delete_confirmation_message')}
                />
            </Card>
        </>
    )
}

export default FlatListTable
