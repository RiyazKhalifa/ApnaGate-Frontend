import { useState, useEffect } from 'react'
import { Grid, Button, Typography } from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { object, string, nonEmpty, email as emailValidator, pipe, optional } from 'valibot'
import CustomTextField from '@core/components/mui/TextField'
import CustomAvatar from '@core/components/mui/Avatar'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import { withAuthCheck } from '@/utils/authWrapper'
import { defaultLogo } from '@/configs/imageConfig'
import NextImage from '@/components/NextImage'

const AddSocietyForm = ({ open, handleClose, addedSociety, editedSociety, updateSociety, refreshSocieties, setLoading }) => {
    const { t } = useTranslation()

    const addSocietySchema = object({
        name: pipe(string(), nonEmpty(t('validation.society_name_required'))),
        name_ar: pipe(string(), nonEmpty(t('validation.society_name_ar_required'))),
        registration_no: optional(string()),
        email: pipe(string(), nonEmpty(t('validation.email_required')), emailValidator(t('validation.email_invalid'))),
        phone: pipe(string(), nonEmpty(t('validation.phone_required'))),
        address: pipe(string(), nonEmpty(t('validation.address_required'))),
        city: pipe(string(), nonEmpty(t('validation.city_required'))),
        district: pipe(string(), nonEmpty(t('validation.district_required'))),
        state: pipe(string(), nonEmpty(t('validation.state_required'))),
        country: pipe(string(), nonEmpty(t('validation.country_required'))),
        zipcode: optional(string())
    })

    const [selectedFile, setSelectedFile] = useState(null)
    const [imgSrc, setImgSrc] = useState(null)

    const { control, handleSubmit, reset, setValue, formState } = useForm({
        defaultValues: {
            name: '',
            name_ar: '',
            registration_no: '',
            email: '',
            phone: '',
            address: '',
            city: '',
            district: '',
            state: '',
            country: '',
            zipcode: '',
            logo: null
        },
        resolver: valibotResolver(addSocietySchema)
    })

    const { isSubmitting, errors } = formState

    useEffect(() => {
        if (editedSociety?.data) {
            setValue('name', editedSociety.data.name || '')
            setValue('name_ar', editedSociety.data.name_ar || '')
            setValue('registration_no', editedSociety.data.registration_no || '')
            setValue('email', editedSociety.data.email || '')
            setValue('phone', editedSociety.data.phone || '')
            setValue('address', editedSociety.data.address || '')
            setValue('city', editedSociety.data.city || '')
            setValue('district', editedSociety.data.district || '')
            setValue('state', editedSociety.data.state || '')
            setValue('country', editedSociety.data.country || '')
            setValue('zipcode', editedSociety.data.zipcode || '')
            setValue('logo', null)

            if (editedSociety.data.logo) {
                setImgSrc(editedSociety.data.logo)
            } else {
                setImgSrc(null)
            }
        } else {
            reset({
                name: '',
                name_ar: '',
                registration_no: '',
                email: '',
                phone: '',
                address: '',
                city: '',
                district: '',
                state: '',
                country: '',
                zipcode: '',
                logo: ''
            })
            setImgSrc(null)
        }
    }, [editedSociety, setValue, reset])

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
            console.log("data", data);
            formData.append('name', data.name)
            formData.append('name_ar', data.name_ar)
            formData.append('registration_no', data.registration_no || '')
            formData.append('email', data.email)
            formData.append('phone', data.phone)
            formData.append('address', data.address)
            formData.append('city', data.city)
            formData.append('district', data.district)
            formData.append('state', data.state)
            formData.append('country', data.country)
            formData.append('zipcode', data.zipcode || '')

            if (selectedFile) {
                formData.append('logo', selectedFile)
            }

            let res
            if (editedSociety?.data) {
                res = await withAuthCheck(() => updateSociety(editedSociety.data.id, formData))
            } else {
                res = await withAuthCheck(() => addedSociety(formData))
            }

            if (!res) return
            if (res.status) {
                setLoading(false)
                handleClose()
                toast.success(res.message)
                refreshSocieties()
            } else {
                setLoading(false)
                toast.error(res.message)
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
                    <i className='tabler-building-community text-[28px]' />
                </CustomAvatar>
                <div className='flex flex-col'>
                    <Typography variant='h5' className='font-bold' color="text.primary">
                        {editedSociety ? t('edit_society') : t('add_new_society')}
                    </Typography>
                    <Typography variant='body2' className='text-slate-500'>
                        {t('manage_society_information')}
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
                            name='name_ar'
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    label={t('name_ar')}
                                    placeholder={t('name_ar')}
                                    error={!!errors.name_ar}
                                    helperText={errors.name_ar?.message}
                                />
                            )}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Controller
                            name='registration_no'
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    label={t('registration_no')}
                                    placeholder={t('registration_no')}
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
                            name='city'
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    label={t('city')}
                                    placeholder={t('city')}
                                    error={!!errors.city}
                                    helperText={errors.city?.message}
                                />
                            )}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Controller
                            name='district'
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    label={t('district')}
                                    placeholder={t('district')}
                                    error={!!errors.district}
                                    helperText={errors.district?.message}
                                />
                            )}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Controller
                            name='state'
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    label={t('state')}
                                    placeholder={t('state')}
                                    error={!!errors.state}
                                    helperText={errors.state?.message}
                                />
                            )}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Controller
                            name='country'
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    label={t('country')}
                                    placeholder={t('country')}
                                    error={!!errors.country}
                                    helperText={errors.country?.message}
                                />
                            )}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Controller
                            name='zipcode'
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    label={t('zipcode')}
                                    placeholder={t('zipcode')}
                                />
                            )}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Controller
                            name='address'
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    multiline
                                    rows={1}
                                    label={t('address')}
                                    placeholder={t('address')}
                                    error={!!errors.address}
                                    helperText={errors.address?.message}
                                />
                            )}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Controller
                            name='logo'
                            control={control}
                            render={({ field }) => (
                                <div className='flex flex-col items-start'>
                                    <Typography variant='body2' sx={{ mb: 1, fontWeight: 500 }}>
                                        {t('logo')}
                                    </Typography>

                                    <div
                                        className='border-2 border-dashed rounded-md p-4 cursor-pointer flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100'
                                        style={{ width: '100%', textAlign: 'center' }}
                                        onClick={() => document.getElementById('logoUploadInput').click()}
                                    >
                                        <input
                                            id='logoUploadInput'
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
                                                <div className='absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-center gap-1 pointer-events-none'>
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
                                startIcon={isSubmitting ? <i className='tabler-loader animate-spin' /> : (editedSociety ? <i className='tabler-device-floppy' /> : <i className='tabler-plus' />)}
                            >
                                {isSubmitting ? t('submitting') : (editedSociety ? t('update_society') : t('add_society'))}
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

export default AddSocietyForm
