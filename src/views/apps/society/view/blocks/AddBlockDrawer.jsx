'use client'

import { useEffect } from 'react'
import { Grid, Button, Typography } from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { object, string, nonEmpty, pipe, optional } from 'valibot'
import CustomTextField from '@core/components/mui/TextField'
import CustomAvatar from '@core/components/mui/Avatar'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import { withAuthCheck } from '@/utils/authWrapper'

const AddBlockDrawer = ({
    open,
    handleClose,
    createBlock,
    updateBlock,
    editedBlock,
    societyId,
    refreshBlocks,
    setLoading
}) => {
    const { t } = useTranslation()

    const blockSchema = object({
        name: pipe(string(), nonEmpty(t('validation.name_required'))),
        description: optional(string())
    })

    const { control, handleSubmit, reset, setValue, formState } = useForm({
        defaultValues: { name: '', description: '' },
        resolver: valibotResolver(blockSchema)
    })

    const { isSubmitting, errors } = formState

    useEffect(() => {
        if (editedBlock?.data) {
            setValue('name', editedBlock.data.name || '')
            setValue('description', editedBlock.data.description || '')
        } else {
            reset({ name: '', description: '' })
        }
    }, [editedBlock, setValue, reset])

    const onSubmit = async data => {
        setLoading(true)
        try {
            const payload = {
                society_id: societyId,
                name: data.name,
                description: data.description || ''
            }

            let res
            if (editedBlock?.data) {
                res = await withAuthCheck(() => updateBlock(editedBlock.data.id, payload))
            } else {
                res = await withAuthCheck(() => createBlock(payload))
            }

            if (!res) return
            if (res.status) {
                handleClose()
                toast.success(res.message)
                refreshBlocks()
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
                    <i className='tabler-square-plus text-[28px]' />
                </CustomAvatar>
                <div className='flex flex-col'>
                    <Typography variant='h5' className='font-bold' color="text.primary">
                        {editedBlock ? t('edit_block') : t('add_block')}
                    </Typography>
                    <Typography variant='body2' className='text-slate-500'>
                        {t('manage_block_information')}
                    </Typography>
                </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)}>
                <Grid container spacing={4}>
                    <Grid item xs={12} md={6}>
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

                    <Grid item xs={12} md={6}>
                        <Controller
                            name='description'
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    label={t('description')}
                                    placeholder={t('description')}
                                    error={!!errors.description}
                                    helperText={errors.description?.message}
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
                                startIcon={isSubmitting ? <i className='tabler-loader animate-spin' /> : (editedBlock ? <i className='tabler-device-floppy' /> : <i className='tabler-plus' />)}
                            >
                                {isSubmitting ? t('submitting') : (editedBlock ? t('update_block') : t('add_block'))}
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

export default AddBlockDrawer
