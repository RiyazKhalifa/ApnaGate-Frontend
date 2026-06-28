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
import { createSocietyUser, updateSocietyUser, viewSocietyUserData } from '@/app/server/actions/societyUser'
import { getSocietyRoles } from '@/app/server/actions/societyRole'
import { useSocietyUsers } from '@/hooks/getSocietyUsers'
import { getInitials } from '@/utils/getInitials'

import AddSocietyUserDrawer from './AddSocietyUserDrawer'
import TablePaginationComponent from '@components/TablePaginationComponent'
import DebouncedInput from '@components/DebouncedInput'
import CustomTextField from '@core/components/mui/TextField'
import CustomAvatar from '@core/components/mui/Avatar'
import DeleteConfirmationDialog from '@/components/DeleteConfirmationDialog'
import NextImage from '@/components/NextImage'
import { defaultLogo } from '@/configs/imageConfig'
import tableStyles from '@core/styles/table.module.css'
import Can from '@/libs/can'

const columnHelper = createColumnHelper()

const SocietyUserListTable = ({ societyId, setLoading }) => {
    const { t, i18n } = useTranslation()
    const isArabic = i18n.language === 'ar'

    const [addUserOpen, setAddUserOpen] = useState(false)
    const [editingUser, setEditingUser] = useState(null)
    const [rowSelection, setRowSelection] = useState({})
    const [deleteOpen, setDeleteOpen] = useState(false)
    const [selectedToDelete, setSelectedToDelete] = useState(null)
    const [globalFilter, setGlobalFilter] = useState('')
    const [sorting, setSorting] = useState([])
    const [societyRoles, setSocietyRoles] = useState([])

    const { users, pagination, loading: usersLoading, fetchUsers } = useSocietyUsers()

    const [tablePagination, setTablePagination] = useState({
        pageIndex: 0,
        pageSize: 10
    })

    useEffect(() => {
        if (usersLoading !== undefined) {
            setLoading(usersLoading)
        }
    }, [usersLoading, setLoading])

    useEffect(() => {
        const fetchRoles = async () => {
            const res = await getSocietyRoles({ society_id: societyId, limit: 100 })
            if (res?.status) {
                setSocietyRoles(res.data.roles || [])
            }
        }
        fetchRoles()
    }, [societyId])

    const refreshUsers = () => {
        const sortBy = sorting.length > 0 ? sorting[0].id : ''
        const sortOrder = sorting.length > 0 ? (sorting[0].desc ? 'desc' : 'asc') : ''
        fetchUsers(societyId, globalFilter, tablePagination.pageIndex + 1, tablePagination.pageSize, sortBy, sortOrder)
    }

    useEffect(() => {
        refreshUsers()
    }, [societyId, globalFilter, sorting, tablePagination.pageIndex, tablePagination.pageSize])

    const handleOpenAddUser = () => {
        setEditingUser(null)
        setAddUserOpen(true)
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const handleOpenEditUser = async id => {
        setLoading(true)
        const result = await viewSocietyUserData(id)
        if (result?.status) {
            setEditingUser(result)
            setAddUserOpen(true)
            window.scrollTo({ top: 0, behavior: 'smooth' })
        } else {
            toast.error(result?.message || t('errors.internal_error'))
        }
        setLoading(false)
    }

    const handleDeleteUser = id => {
        setSelectedToDelete(id)
        setDeleteOpen(true)
    }

    const getAvatar = ({ profile_image, name }) =>
        profile_image ? (
            <NextImage
                src={profile_image}
                alt={name}
                width={34}
                height={34}
                className='rounded-full object-cover'
            />
        ) : (
            <CustomAvatar size={34}>{getInitials(name)}</CustomAvatar>
        )

    const columns = useMemo(
        () => [
            columnHelper.accessor('name', {
                header: t('name'),
                cell: ({ row }) => (
                    <div className='flex items-center gap-4'>
                        {getAvatar(row.original)}
                        <Typography color='text.primary' className='font-medium'>
                            {row.original.name}
                        </Typography>
                    </div>
                )
            }),
            columnHelper.accessor('email', {
                header: t('contacts'),
                cell: ({ row }) => (
                    <div className='flex flex-col'>
                        <Typography color='text.primary' variant='body2'>
                            {row.original.email || 'N/A'}
                        </Typography>
                        {row.original.phone && (
                            <Typography variant='caption' className='text-slate-500'>
                                {row.original.phone}
                            </Typography>
                        )}
                    </div>
                )
            }),
            columnHelper.accessor('role', {
                header: t('role'),
                cell: ({ row }) => {
                    const role = row.original.role
                    return (
                        <Typography color='text.primary'>
                            {role ? (isArabic ? role.name_ar : role.name) : 'N/A'}
                        </Typography>
                    )
                }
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
                                const prevStatus = row.original.status
                                const newStatus = e.target.checked ? 'active' : 'inactive'
                                try {
                                    const res = await withAuthCheck(() =>
                                        updateStatus({
                                            module: 'society_user',
                                            id: row.original.id,
                                            status: newStatus
                                        })
                                    )
                                    if (!res) return

                                    if (res.status === true) {
                                        toast.success(res.message)
                                        refreshUsers()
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
                        <Can permission='society_user.update'>
                            <Tooltip title={t('edit')}>
                                <IconButton
                                    className='transition-all duration-200'
                                    onClick={() => handleOpenEditUser(row.original.id)}
                                >
                                    <i className='tabler-edit text-[22px] text-textSecondary' />
                                </IconButton>
                            </Tooltip>
                        </Can>
                        <Can permission='society_user.delete'>
                            <Tooltip title={t('delete')}>
                                <IconButton
                                    onClick={() => handleDeleteUser(row.original.id)}
                                    className='transition-all duration-200'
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
        [users, t, isArabic]
    )

    const table = useReactTable({
        data: users,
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
            <Slide direction='down' in={addUserOpen} mountOnEnter unmountOnExit>
                <div>
                    <AddSocietyUserDrawer
                        open={addUserOpen}
                        handleClose={() => {
                            setAddUserOpen(false)
                            setEditingUser(null)
                        }}
                        createSocietyUser={createSocietyUser}
                        updateSocietyUser={updateSocietyUser}
                        editedUser={editingUser}
                        societyRoles={societyRoles}
                        refreshUsers={refreshUsers}
                        setLoading={setLoading}
                        societyId={societyId}
                    />
                </div>
            </Slide>

            <Card>
                <CardHeader
                    className='pbe-4'
                    title={
                        <div className='flex items-center gap-3'>
                            <CustomAvatar color='primary' skin='light' variant='rounded' size={34}>
                                <i className='tabler-users text-[22px]' />
                            </CustomAvatar>
                            <Typography variant='h5' className='font-bold'>
                                {t('society_users')}
                            </Typography>
                        </div>
                    }
                />
                <div className='flex justify-between flex-col md:flex-row items-start md:items-center p-6 border-bs gap-4'>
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
                    <div className='flex flex-col sm:flex-row gap-4'>
                        <DebouncedInput
                            value={globalFilter}
                            onChange={v => setGlobalFilter(String(v))}
                            placeholder={t('search_by_name_and_email')}
                            className='is-full sm:is-[320px]'
                        />
                        <Can permission='society_user.create'>
                            <Button
                                variant='contained'
                                startIcon={<i className='tabler-plus' />}
                                onClick={handleOpenAddUser}
                            >
                                {t('add_new_user')}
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
                                    <tr key={row.id} className={classnames({ selected: row.getIsSelected() })}>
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
                                module: 'society_user',
                                id: selectedToDelete
                            })
                        )
                        if (result?.status) {
                            refreshUsers()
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

export default SocietyUserListTable
