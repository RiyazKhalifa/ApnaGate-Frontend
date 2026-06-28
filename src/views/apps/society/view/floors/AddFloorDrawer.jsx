'use client'

import { useEffect, useState } from 'react'
import { Grid, Button, Typography, MenuItem } from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { object, string, nonEmpty, pipe } from 'valibot'
import CustomTextField from '@core/components/mui/TextField'
import CustomAvatar from '@core/components/mui/Avatar'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import { withAuthCheck } from '@/utils/authWrapper'
import { getTowers } from '@/app/server/actions/tower'

const AddFloorDrawer = ({
    open,
    handleClose,
    createFloor,
    updateFloor,
    editedFloor,
    blocks,
    societyId,
    refreshFloors,
    setLoading
}) => {
    const { t } = useTranslation()

    const floorSchema = object({
        block_id: pipe(string(), nonEmpty(t('validation.block_required'))),
        tower_id: pipe(string(), nonEmpty(t('validation.tower_required'))),
        floor_number: pipe(string(), nonEmpty(t('validation.floor_number_required')))
    })

    const { control, handleSubmit, reset, setValue, watch, formState } = useForm({
        defaultValues: { block_id: '', tower_id: '', floor_number: '0' },
        resolver: valibotResolver(floorSchema)
    })

    const { isSubmitting, errors } = formState
    const watchBlockId = watch('block_id')
    const [towersList, setTowersList] = useState([])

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
        if (editedFloor?.data) {
            setValue('block_id', String(editedFloor.data.tower?.block_id || ''))
            setValue('tower_id', String(editedFloor.data.tower_id || ''))
            setValue('floor_number', String(editedFloor.data.floor_number ?? '0'))
        } else {
            reset({ block_id: '', tower_id: '', floor_number: '0' })
        }
    }, [editedFloor, setValue, reset])

    const onSubmit = async data => {
        setLoading(true)
        try {
            const payload = {
                tower_id: parseInt(data.tower_id),
                floor_number: parseInt(data.floor_number)
            }

            let res
            if (editedFloor?.data) {
                res = await withAuthCheck(() => updateFloor(editedFloor.data.id, payload))
            } else {
                res = await withAuthCheck(() => createFloor(payload))
            }

            if (!res) return
            if (res.status) {
                handleClose()
                toast.success(res.message)
                refreshFloors()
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
                    <i className='tabler-layers-intersect text-[28px]' />
                </CustomAvatar>
                <div className='flex flex-col'>
                    <Typography variant='h5' className='font-bold' color="text.primary">
                        {editedFloor ? t('edit_floor') : t('add_floor')}
                    </Typography>
                    <Typography variant='body2' className='text-slate-500'>
                        {t('manage_floor_information')}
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
                            name='floor_number'
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    type='number'
                                    label={t('floor_number')}
                                    placeholder='e.g. 1'
                                    error={!!errors.floor_number}
                                    helperText={errors.floor_number?.message}
                                />
                            )}
                        />
                    </Grid>

                    <Grid item xs={12}>
                        <div className='flex items-center flex-row-reverse gap-4 mt-4 border-t pt-4'>
                            <Button
                                variant='contained'
                                type='submit'
                                disabled={isSubmitting}
                                startIcon={isSubmitting ? <i className='tabler-loader animate-spin' /> : (editedFloor ? <i className='tabler-device-floppy' /> : <i className='tabler-plus' />)}
                            >
                                {isSubmitting ? t('submitting') : (editedFloor ? t('update_floor') : t('add_floor'))}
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

export default AddFloorDrawer
