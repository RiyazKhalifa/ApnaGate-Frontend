'use client'

import { useEffect } from 'react'
import { Grid, Button, Typography, MenuItem } from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { object, string, nonEmpty, pipe, integer, min } from 'valibot'
import CustomTextField from '@core/components/mui/TextField'
import CustomAvatar from '@core/components/mui/Avatar'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import { withAuthCheck } from '@/utils/authWrapper'

const AddTowerDrawer = ({
    open,
    handleClose,
    createTower,
    updateTower,
    editedTower,
    blocks,
    refreshTowers,
    setLoading
}) => {
    const { t } = useTranslation()

    const towerSchema = object({
        block_id: pipe(string(), nonEmpty(t('validation.block_required'))),
        name: pipe(string(), nonEmpty(t('validation.name_required'))),
        floors_count: pipe(string(), nonEmpty(t('validation.floors_count_required')))
    })

    const { control, handleSubmit, reset, setValue, formState } = useForm({
        defaultValues: { block_id: '', name: '', floors_count: '0' },
        resolver: valibotResolver(towerSchema)
    })

    const { isSubmitting, errors } = formState

    useEffect(() => {
        if (editedTower?.data) {
            setValue('block_id', String(editedTower.data.block_id || ''))
            setValue('name', editedTower.data.name || '')
            setValue('floors_count', String(editedTower.data.floors_count || '0'))
        } else {
            reset({ block_id: '', name: '', floors_count: '0' })
        }
    }, [editedTower, setValue, reset])

    const onSubmit = async data => {
        setLoading(true)
        try {
            const payload = {
                block_id: parseInt(data.block_id),
                name: data.name,
                floors_count: parseInt(data.floors_count)
            }

            let res
            if (editedTower?.data) {
                res = await withAuthCheck(() => updateTower(editedTower.data.id, payload))
            } else {
                res = await withAuthCheck(() => createTower(payload))
            }

            if (!res) return
            if (res.status) {
                handleClose()
                toast.success(res.message)
                refreshTowers()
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
                    <i className='tabler-building-plus text-[28px]' />
                </CustomAvatar>
                <div className='flex flex-col'>
                    <Typography variant='h5' className='font-bold' color="text.primary">
                        {editedTower ? t('edit_tower') : t('add_tower')}
                    </Typography>
                    <Typography variant='body2' className='text-slate-500'>
                        {t('manage_tower_information')}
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
                            name='name'
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    label={t('name')}
                                    placeholder={t('name')}
                                    error={!!errors.name}
                                    helperText={errors.name?.message}
                                />
                            )}
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <Controller
                            name='floors_count'
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    type='number'
                                    label={t('floors_count')}
                                    placeholder='e.g. 5'
                                    error={!!errors.floors_count}
                                    helperText={errors.floors_count?.message}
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
                                startIcon={isSubmitting ? <i className='tabler-loader animate-spin' /> : (editedTower ? <i className='tabler-device-floppy' /> : <i className='tabler-plus' />)}
                            >
                                {isSubmitting ? t('submitting') : (editedTower ? t('update_tower') : t('add_tower'))}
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

export default AddTowerDrawer
