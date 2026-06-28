'use client'

import { useEffect, useState } from 'react'
import { Grid, Button, Typography, MenuItem } from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { object, string, nonEmpty, pipe, optional } from 'valibot'
import CustomTextField from '@core/components/mui/TextField'
import CustomAvatar from '@core/components/mui/Avatar'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import { withAuthCheck } from '@/utils/authWrapper'
import { getTowers } from '@/app/server/actions/tower'
import { getFloors } from '@/app/server/actions/floor'

const AddFlatDrawer = ({
    open,
    handleClose,
    createFlat,
    updateFlat,
    editedFlat,
    blocks,
    societyId,
    refreshFlats,
    setLoading
}) => {
    const { t } = useTranslation()

    const flatSchema = object({
        block_id: pipe(string(), nonEmpty(t('validation.block_required'))),
        tower_id: pipe(string(), nonEmpty(t('validation.tower_required'))),
        floor_id: pipe(string(), nonEmpty(t('validation.floor_required'))),
        flat_number: pipe(string(), nonEmpty(t('validation.flat_number_required'))),
        type: pipe(string(), nonEmpty(t('validation.flat_type_required'))),
        area: optional(string()),
        parking_slots: optional(string()),
        status: optional(string())
    })

    const { control, handleSubmit, reset, setValue, watch, formState } = useForm({
        defaultValues: { block_id: '', tower_id: '', floor_id: '', flat_number: '', type: '2BHK', area: '', parking_slots: '0', status: 'vacant' },
        resolver: valibotResolver(flatSchema)
    })

    const { isSubmitting, errors } = formState
    const watchBlockId = watch('block_id')
    const watchTowerId = watch('tower_id')

    const [towersList, setTowersList] = useState([])
    const [floorsList, setFloorsList] = useState([])

    useEffect(() => {
        const fetchTowersForBlock = async () => {
            if (!watchBlockId) {
                setTowersList([])
                return
            }
            const res = await getTowers({ society_id: societyId, block_id: watchBlockId, limit: 100 })
            if (res?.status) {
                setTowersList(res.data.towers || [])
            }
        }
        fetchTowersForBlock()
    }, [watchBlockId, societyId])

    useEffect(() => {
        const fetchFloorsForTower = async () => {
            if (!watchTowerId) {
                setFloorsList([])
                return
            }
            const res = await getFloors({ society_id: societyId, tower_id: watchTowerId, limit: 100 })
            if (res?.status) {
                setFloorsList(res.data.floors || [])
            }
        }
        fetchFloorsForTower()
    }, [watchTowerId, societyId])

    useEffect(() => {
        if (editedFlat?.data) {
            setValue('block_id', String(editedFlat.data.block_id || ''))
            setValue('tower_id', String(editedFlat.data.tower_id || ''))
            setValue('floor_id', String(editedFlat.data.floor_id || ''))
            setValue('flat_number', editedFlat.data.flat_number || '')
            setValue('type', editedFlat.data.type || '2BHK')
            setValue('area', String(editedFlat.data.area || ''))
            setValue('parking_slots', String(editedFlat.data.parking_slots || '0'))
            setValue('status', editedFlat.data.status || 'vacant')
        } else {
            reset({ block_id: '', tower_id: '', floor_id: '', flat_number: '', type: '2BHK', area: '', parking_slots: '0', status: 'vacant' })
        }
    }, [editedFlat, setValue, reset])

    const onSubmit = async data => {
        setLoading(true)
        try {
            const payload = {
                society_id: societyId,
                block_id: parseInt(data.block_id),
                tower_id: parseInt(data.tower_id),
                floor_id: parseInt(data.floor_id),
                flat_number: data.flat_number,
                type: data.type,
                area: data.area ? parseFloat(data.area) : null,
                parking_slots: data.parking_slots ? parseInt(data.parking_slots) : 0,
                status: data.status || 'vacant'
            }

            let res
            if (editedFlat?.data) {
                res = await withAuthCheck(() => updateFlat(editedFlat.data.id, payload))
            } else {
                res = await withAuthCheck(() => createFlat(payload))
            }

            if (!res) return
            if (res.status) {
                handleClose()
                toast.success(res.message)
                refreshFlats()
            } else {
                toast.error(res.message || t('errors.internal_error'))
            }
        } catch (err) {
            toast.error(t('validation.something_went_wrong'))
        } finally {
            setLoading(false)
        }
    }

    const handleReset = () => {
        handleClose()
        reset()
    }

    if (!open) return null

    return (
        <div className='p-6 border rounded-md mb-6 bg-white shadow-md slide-down'>
            <div className='flex items-center gap-4 border-b pb-5 mb-6'>
                <CustomAvatar color='primary' skin='light' variant='rounded' size={44}>
                    <i className='tabler-home-plus text-[28px]' />
                </CustomAvatar>
                <div className='flex flex-col'>
                    <Typography variant='h5' className='font-bold' color="text.primary">
                        {editedFlat ? t('edit_flat') : t('add_flat')}
                    </Typography>
                    <Typography variant='body2' className='text-slate-500'>
                        {t('manage_flat_information')}
                    </Typography>
                </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)}>
                <Grid container spacing={4}>
                    <Grid item xs={12} md={4}>
                        <Controller
                            name='block_id'
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    select
                                    fullWidth
                                    label={t('block')}
                                    error={!!errors.block_id}
                                    helperText={errors.block_id?.message}
                                >
                                    {blocks.map(block => (
                                        <MenuItem key={block.id} value={String(block.id)}>
                                            {block.name}
                                        </MenuItem>
                                    ))}
                                </CustomTextField>
                            )}
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <Controller
                            name='tower_id'
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    select
                                    fullWidth
                                    disabled={!watchBlockId}
                                    label={t('tower')}
                                    error={!!errors.tower_id}
                                    helperText={errors.tower_id?.message}
                                >
                                    {towersList.map(tower => (
                                        <MenuItem key={tower.id} value={String(tower.id)}>
                                            {tower.name}
                                        </MenuItem>
                                    ))}
                                </CustomTextField>
                            )}
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <Controller
                            name='floor_id'
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    select
                                    fullWidth
                                    disabled={!watchTowerId}
                                    label={t('floor')}
                                    error={!!errors.floor_id}
                                    helperText={errors.floor_id?.message}
                                >
                                    {floorsList.map(floor => (
                                        <MenuItem key={floor.id} value={String(floor.id)}>
                                            {floor.floor_number}
                                        </MenuItem>
                                    ))}
                                </CustomTextField>
                            )}
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <Controller
                            name='flat_number'
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    label={t('flat_number')}
                                    placeholder={t('flat_number')}
                                    error={!!errors.flat_number}
                                    helperText={errors.flat_number?.message}
                                />
                            )}
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <Controller
                            name='type'
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    select
                                    fullWidth
                                    label={t('type')}
                                    error={!!errors.type}
                                    helperText={errors.type?.message}
                                >
                                    {['1BHK', '2BHK', '3BHK', '4BHK', 'VILLA'].map(t => (
                                        <MenuItem key={t} value={t}>
                                            {t}
                                        </MenuItem>
                                    ))}
                                </CustomTextField>
                            )}
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <Controller
                            name='area'
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    type='number'
                                    label={t('area_sqft')}
                                    placeholder='e.g. 1200'
                                    error={!!errors.area}
                                    helperText={errors.area?.message}
                                />
                            )}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Controller
                            name='parking_slots'
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    type='number'
                                    label={t('parking_slots')}
                                    placeholder='e.g. 1'
                                    error={!!errors.parking_slots}
                                    helperText={errors.parking_slots?.message}
                                />
                            )}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Controller
                            name='status'
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    select
                                    fullWidth
                                    label={t('status')}
                                    error={!!errors.status}
                                    helperText={errors.status?.message}
                                >
                                    {[
                                        { value: 'vacant', label: t('vacant') },
                                        { value: 'occupied', label: t('occupied') },
                                        { value: 'maintenance', label: t('maintenance') }
                                    ].map(s => (
                                        <MenuItem key={s.value} value={s.value}>
                                            {s.label}
                                        </MenuItem>
                                    ))}
                                </CustomTextField>
                            )}
                        />
                    </Grid>

                    <Grid item xs={12}>
                        <div className='flex items-center flex-row-reverse gap-4 mt-4 border-t pt-4'>
                            <Button
                                variant='contained'
                                type='submit'
                                disabled={isSubmitting}
                                startIcon={isSubmitting ? <i className='tabler-loader animate-spin' /> : (editedFlat ? <i className='tabler-device-floppy' /> : <i className='tabler-plus' />)}
                            >
                                {isSubmitting ? t('submitting') : (editedFlat ? t('update_flat') : t('add_flat'))}
                            </Button>
                            <Button
                                variant='tonal'
                                color='secondary'
                                type='button'
                                onClick={handleReset}
                                startIcon={<i className='tabler-x' />}
                            >
                                {t('cancel')}
                            </Button>
                        </div>
                    </Grid>
                </Grid>
            </form>
        </div>
    )
}

export default AddFlatDrawer
