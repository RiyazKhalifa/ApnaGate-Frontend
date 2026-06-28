'use client'

import { useEffect, useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Card, CardHeader, Button, Typography, IconButton, MenuItem, Slide, Tooltip } from '@mui/material'
import Switch from '@mui/material/Switch'
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable, getSortedRowModel } from '@tanstack/react-table'
import classnames from 'classnames'
import toast from 'react-hot-toast'
import { withAuthCheck } from '@/utils/authWrapper'

import { updateStatus, deleteRecord } from '@/app/server/actions/common'
import { createFloor, updateFloor, viewFloorData } from '@/app/server/actions/floor'
import { getBlocks } from '@/app/server/actions/block'
import { getTowers } from '@/app/server/actions/tower'
import { useFloors } from '@/hooks/useFloors'

import AddFloorDrawer from './AddFloorDrawer'
import TablePaginationComponent from '@components/TablePaginationComponent'
import DebouncedInput from '@components/DebouncedInput'
import CustomTextField from '@core/components/mui/TextField'
import CustomAvatar from '@core/components/mui/Avatar'
import DeleteConfirmationDialog from '@/components/DeleteConfirmationDialog'
import tableStyles from '@core/styles/table.module.css'
import Can from '@/libs/can'

const columnHelper = createColumnHelper()

const FloorListTable = ({ societyId, setLoading }) => {
    const { t } = useTranslation()

    const [addFloorOpen, setAddFloorOpen] = useState(false)
    const [editingFloor, setEditingFloor] = useState(null)
    const [rowSelection, setRowSelection] = useState({})
    const [deleteOpen, setDeleteOpen] = useState(false)
    const [selectedToDelete, setSelectedToDelete] = useState(null)
    const [globalFilter, setGlobalFilter] = useState('')
    const [selectedBlockId, setSelectedBlockId] = useState('')
    const [selectedTowerId, setSelectedTowerId] = useState('')
    const [blocks, setBlocks] = useState([])
    const [towers, setTowers] = useState([])
    const [sorting, setSorting] = useState([])

    const { floors, pagination, loading: floorsLoading, fetchFloors } = useFloors()

    const [tablePagination, setTablePagination] = useState({
        pageIndex: 0,
        pageSize: 10
    })

    useEffect(() => {
        if (floorsLoading !== undefined) {
            setLoading(floorsLoading)
        }
    }, [floorsLoading, setLoading])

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

    const refreshFloors = () => {
        const sortBy = sorting.length > 0 ? sorting[0].id : ''
        const sortOrder = sorting.length > 0 ? (sorting[0].desc ? 'desc' : 'asc') : ''
        fetchFloors(societyId, selectedBlockId, selectedTowerId, globalFilter, tablePagination.pageIndex + 1, tablePagination.pageSize, sortBy, sortOrder)
    }

    useEffect(() => {
        refreshFloors()
    }, [societyId, selectedBlockId, selectedTowerId, globalFilter, sorting, tablePagination.pageIndex, tablePagination.pageSize])

    const handleOpenAddFloor = () => {
        setEditingFloor(null)
        setAddFloorOpen(true)
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const handleOpenEditFloor = async id => {
        setLoading(true)
        const result = await viewFloorData(id)
        if (result?.status) {
            setEditingFloor(result)
            setAddFloorOpen(true)
            window.scrollTo({ top: 0, behavior: 'smooth' })
        } else {
            toast.error(result?.message || t('errors.internal_error'))
        }
        setLoading(false)
    }

    const handleDeleteFloor = id => {
        setSelectedToDelete(id)
        setDeleteOpen(true)
    }

    const columns = useMemo(
        () => [
            columnHelper.accessor('floor_number', {
                header: t('floor_number'),
                cell: ({ row }) => (
                    <Typography color='text.primary' className='font-medium'>
                        {row.original.floor_number}
                    </Typography>
                )
            }),
            columnHelper.accessor('tower', {
                header: t('tower'),
                cell: ({ row }) => (
                    <Typography color='text.primary'>
                        {row.original.tower?.name || 'N/A'}
                    </Typography>
                )
            }),
            columnHelper.accessor('block', {
                header: t('block'),
                cell: ({ row }) => (
                    <Typography color='text.secondary'>
                        {row.original.tower?.block?.name || 'N/A'}
                    </Typography>
                )
            }),
            columnHelper.accessor('status', {
                header: t('status'),
                cell: ({ row }) => {
                    const isActive = row.original.status?.toLowerCase() === 'active'

                    return (
                        <Switch
                            checked={isActive}
                            onChange={async e => {
                                setLoading(true)
                                const newStatus = e.target.checked ? 'active' : 'inactive'
                                try {
                                    const res = await withAuthCheck(() =>
                                        updateStatus({
                                            module: 'floor',
                                            id: row.original.id,
                                            status: newStatus
                                        })
                                    )
                                    if (!res) return

                                    if (res.status === true) {
                                        toast.success(res.message)
                                        refreshFloors()
                                    } else {
                                        toast.error(res.message)
                                    }
                                } catch (err) {
                                    toast.error(err.message || t('errors.internal_error'))
                                } finally {
                                    setLoading(false)
                                }
                            }}
                        />
                    )
                },
                enableSorting: false
            }),
            columnHelper.accessor('action', {
                header: t('action'),
                cell: ({ row }) => (
                    <div className='flex items-center gap-2'>
                        <Can permission='floor.update'>
                            <Tooltip title={t('edit')}>
                                <IconButton
                                    onClick={() => handleOpenEditFloor(row.original.id)}
                                >
                                    <i className='tabler-edit text-[22px] text-textSecondary' />
                                </IconButton>
                            </Tooltip>
                        </Can>
                        <Can permission='floor.delete'>
                            <Tooltip title={t('delete')}>
                                <IconButton
                                    onClick={() => handleDeleteFloor(row.original.id)}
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
        [floors, t]
    )

    const table = useReactTable({
        data: floors,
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
            <Slide direction='down' in={addFloorOpen} mountOnEnter unmountOnExit>
                <div>
                    <AddFloorDrawer
                        open={addFloorOpen}
                        handleClose={() => {
                            setAddFloorOpen(false)
                            setEditingFloor(null)
                        }}
                        createFloor={createFloor}
                        updateFloor={updateFloor}
                        editedFloor={editingFloor}
                        blocks={blocks}
                        societyId={societyId}
                        refreshFloors={refreshFloors}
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
                                <i className='tabler-layers-intersect text-[22px]' />
                            </CustomAvatar>
                            <Typography variant='h5' className='font-bold'>
                                {t('floors')}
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
                                table.setPageIndex(0)
                            }}
                            className='w-[160px]'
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
                                table.setPageIndex(0)
                            }}
                            className='w-[160px]'
                            SelectProps={{ displayEmpty: true }}
                        >
                            <MenuItem value=''>{t('filter_by_tower')}</MenuItem>
                            {towers.map(tower => (
                                <MenuItem key={tower.id} value={String(tower.id)}>
                                    {tower.name}
                                </MenuItem>
                            ))}
                        </CustomTextField>
                    </div>
                    <div className='flex flex-col sm:flex-row gap-4'>
                        <DebouncedInput
                            value={globalFilter}
                            onChange={v => setGlobalFilter(String(v))}
                            placeholder={t('search_by_floor')}
                            className='is-full sm:is-[320px]'
                        />
                        <Can permission='floor.create'>
                            <Button
                                variant='contained'
                                startIcon={<i className='tabler-plus' />}
                                onClick={handleOpenAddFloor}
                            >
                                {t('add_new_floor')}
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
                                module: 'floor',
                                id: selectedToDelete
                            })
                        )
                        if (result?.status) {
                            refreshFloors()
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

export default FloorListTable
