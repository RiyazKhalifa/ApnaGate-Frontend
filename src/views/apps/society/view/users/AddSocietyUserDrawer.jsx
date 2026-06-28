'use client'

import { useState, useEffect } from 'react'
import { Grid, Button, Typography, MenuItem } from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { object, string, nonEmpty, email as emailValidator, pipe } from 'valibot'
import CustomTextField from '@core/components/mui/TextField'
import CustomAvatar from '@core/components/mui/Avatar'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import { withAuthCheck } from '@/utils/authWrapper'
import { defaultLogo } from '@/configs/imageConfig'
import NextImage from '@/components/NextImage'

const AddSocietyUserDrawer = ({
    open,
    handleClose,
    createSocietyUser,
    updateSocietyUser,
    editedUser,
    societyId,
    societyRoles,
    refreshUsers,
    setLoading
}) => {
    const { t, i18n } = useTranslation()
    const isArabic = i18n.language === 'ar'

    const addUserSchema = object({
        name: pipe(string(), nonEmpty(t('validation.name_required'))),
        email: pipe(string(), nonEmpty(t('validation.email_required')), emailValidator(t('validation.email_invalid'))),
        phone: pipe(string(), nonEmpty(t('validation.phone_required'))),
        society_role_id: pipe(string(), nonEmpty(t('validation.role_required')))
    })

    const [selectedFile, setSelectedFile] = useState(null)
    const [imgSrc, setImgSrc] = useState(null)

    const { control, handleSubmit, reset, setValue, formState } = useForm({
        defaultValues: { name: '', email: '', phone: '', society_role_id: '', profile_image: null },
        resolver: valibotResolver(addUserSchema)
    })

    const { isSubmitting, errors } = formState

    useEffect(() => {
        if (editedUser?.data) {
            setValue('name', editedUser.data.name || '')
            setValue('email', editedUser.data.email || '')
            setValue('phone', editedUser.data.phone || '')
            setValue('society_role_id', String(editedUser.data.role?.id || ''))
            setValue('profile_image', null)

            if (editedUser.data.profile_image) {
                setImgSrc(editedUser.data.profile_image)
            } else {
                setImgSrc(null)
            }
        } else {
            reset({ name: '', email: '', phone: '', profile_image: '', society_role_id: '' })
            setImgSrc(null)
        }
    }, [editedUser, setValue, reset])

    const handleFileChange = (e, field) => {
        const file = e.target.files[0]
        setSelectedFile(file)
        field.onChange(file)

        if (file) {
            const reader = new FileReader()
            reader.onload = () => setImgSrc(reader.result)
            reader.readAsDataURL(file)
        } else {
            setImgSrc(null)
        }
    }

    const onSubmit = async data => {
        setLoading(true)
        try {
            const formData = new FormData()
            formData.append('society_id', societyId)
            formData.append('name', data.name)
            formData.append('email', data.email)
            formData.append('phone', data.phone)
            formData.append('society_role_id', data.society_role_id)

            if (selectedFile) {
                formData.append('profile_image', selectedFile)
            }

            let res
            if (editedUser?.data) {
                res = await withAuthCheck(() => updateSocietyUser(editedUser.data.id, formData))
            } else {
                res = await withAuthCheck(() => createSocietyUser(formData))
            }

            if (!res) return
            if (res.status) {
                handleClose()
                toast.success(res.message)
                refreshUsers()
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
                    <i className='tabler-user-plus text-[28px]' />
                </CustomAvatar>
                <div className='flex flex-col'>
                    <Typography variant='h5' className='font-bold' color="text.primary">
                        {editedUser ? t('edit_society_user') : t('add_society_user')}
                    </Typography>
                    <Typography variant='body2' className='text-slate-500'>
                        {t('manage_user_information')}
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
                            name='email'
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    type='email'
                                    label={t('email')}
                                    placeholder={t('email')}
                                    error={!!errors.email}
                                    helperText={errors.email?.message}
                                />
                            )}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Controller
                            name='phone'
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    label={t('phone')}
                                    placeholder={t('phone')}
                                    error={!!errors.phone}
                                    helperText={errors.phone?.message}
                                />
                            )}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Controller
                            name='society_role_id'
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    select
                                    fullWidth
                                    label={t('role')}
                                    error={!!errors.society_role_id}
                                    helperText={errors.society_role_id?.message}
                                >
                                    {societyRoles.map(role => (
                                        <MenuItem key={role.id} value={String(role.id)}>
                                            {isArabic ? role.name_ar : role.name}
                                        </MenuItem>
                                    ))}
                                </CustomTextField>
                            )}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Controller
                            name='profile_image'
                            control={control}
                            render={({ field }) => (
                                <div className='flex flex-col items-start'>
                                    <Typography variant='body2' sx={{ mb: 1, fontWeight: 500 }}>
                                        {t('profile_image')}
                                    </Typography>

                                    <div
                                        className='border-2 border-dashed rounded-md p-4 cursor-pointer flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100'
                                        style={{ width: '100%', textAlign: 'center' }}
                                        onClick={() => document.getElementById('imageUploadInput').click()}
                                    >
                                        <input
                                            id='imageUploadInput'
                                            type='file'
                                            accept='image/*'
                                            style={{ display: 'none' }}
                                            onChange={e => handleFileChange(e, field)}
                                        />

                                        {imgSrc && imgSrc !== defaultLogo ? (
                                            <div className='relative w-full h-[120px] flex items-center justify-center'>
                                                <NextImage
                                                    src={imgSrc}
                                                    alt='Preview'
                                                    width={100}
                                                    height={100}
                                                    className='rounded-md object-cover border'
                                                />
                                                <div className='absolute inset-0 bg-black/10 opacity-0 hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-center gap-1 pointer-events-none'>
                                                    <i className='tabler-camera text-white text-2xl' />
                                                    <Typography variant='caption' className='text-white font-semibold'>
                                                        {t('change_image')}
                                                    </Typography>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className='flex flex-col items-center justify-center py-2'>
                                                <div className='w-10 h-10 rounded-full flex items-center justify-center bg-primaryLight text-primary mb-2'>
                                                    <i className='tabler-cloud-upload text-xl' />
                                                </div>
                                                <Typography variant='body2' className='font-medium text-textSecondary'>
                                                    {t('click_to_upload')}
                                                </Typography>
                                                <Typography variant='caption' className='text-textDisabled'>
                                                    {t('allowed_JPG_JPEG_PNG')}
                                                </Typography>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        />
                    </Grid>

                    <Grid item xs={12}>
                        <div className='flex items-center flex-row-reverse gap-4 mt-4 border-t pt-4'>
                            <Button
                                variant='contained'
                                type='submit'
                                disabled={isSubmitting}
                                startIcon={isSubmitting ? <i className='tabler-loader animate-spin' /> : (editedUser ? <i className='tabler-device-floppy' /> : <i className='tabler-plus' />)}
                            >
                                {isSubmitting ? t('submitting') : (editedUser ? t('update_user') : t('add_user'))}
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

export default AddSocietyUserDrawer
