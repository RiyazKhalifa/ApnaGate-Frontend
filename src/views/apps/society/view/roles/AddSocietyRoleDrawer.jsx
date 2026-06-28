'use client'

import { useState, useEffect } from 'react'
import { Grid, Button, Typography, Checkbox, FormGroup, FormControlLabel, Card, CardContent } from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { object, string, nonEmpty, pipe } from 'valibot'
import CustomTextField from '@core/components/mui/TextField'
import CustomAvatar from '@core/components/mui/Avatar'
import tableStyles from '@core/styles/table.module.css'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import { withAuthCheck } from '@/utils/authWrapper'

const AddSocietyRoleDrawer = ({
    open,
    handleClose,
    createSocietyRole,
    updateSocietyRole,
    editedRole,
    permissions,
    refreshRoles,
    setLoading,
    societyId
}) => {
    const { t, i18n } = useTranslation()
    const isArabic = i18n.language === 'ar'

    const addRoleSchema = object({
        name: pipe(string(), nonEmpty(t('validation.name_is_required'))),
        name_ar: pipe(string(), nonEmpty(t('validation.arabic_name_is_required'))),
        description: string()
    })

    const [selectedPermissions, setSelectedPermissions] = useState([])

    const { control, handleSubmit, reset, setValue, formState } = useForm({
        defaultValues: { name: '', name_ar: '', description: '' },
        resolver: valibotResolver(addRoleSchema)
    })
    const { isSubmitting, errors } = formState

    useEffect(() => {
        if (editedRole) {
            setValue('name', editedRole.name || '')
            setValue('name_ar', editedRole.name_ar || '')
            setValue('description', editedRole.description || '')
            setSelectedPermissions(editedRole.permissions?.map(p => p.permission_key) || [])
        } else {
            reset({ name: '', name_ar: '', description: '' })
            setSelectedPermissions([])
        }
    }, [editedRole, setValue, reset])

    const safePermissions = permissions || []
    const groupedPermissions = safePermissions.reduce((acc, perm) => {
        const group = perm.module || 'Other'
        if (!acc[group]) acc[group] = []
        acc[group].push(perm)
        return acc
    }, {})

    const togglePermission = key => {
        setSelectedPermissions(prev => (prev.includes(key) ? prev.filter(p => p !== key) : [...prev, key]))
    }

    const handleSelectAll = () => {
        if (selectedPermissions.length === safePermissions.length) {
            setSelectedPermissions([])
        } else {
            setSelectedPermissions(safePermissions.map(p => p.name))
        }
    }

    const formatGroupName = (group) => {
        return group
            .split('_')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ')
    }

    const formatActionName = (action) => {
        return action
            .split('_')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ')
    }

    const onSubmit = async data => {
        setLoading(true)
        if (selectedPermissions.length === 0) {
            toast.error(t('validation.please_select_at_least_one_permission'))
            setLoading(false)
            return
        }

        try {
            const payload = {
                society_id: societyId,
                name: data.name,
                name_ar: data.name_ar,
                description: data.description,
                permissionKeys: selectedPermissions
            }

            const res = editedRole
                ? await withAuthCheck(() => updateSocietyRole(editedRole.id, payload))
                : await withAuthCheck(() => createSocietyRole(payload))

            if (!res) return
            if (!res?.status) {
                toast.error(res?.message || t('errors.internal_error'))
                return
            }

            handleClose()
            toast.success(res?.message)
            refreshRoles()
        } catch (err) {
            toast.error(err?.message || err)
        } finally {
            setLoading(false)
        }
    }

    const handleReset = () => {
        handleClose()
        reset()
    }

    return (
        <Card style={{ display: open ? 'block' : 'none' }} className='mb-6 border bg-white shadow-md'>
            <CardContent className='flex flex-col gap-6 p-6'>
                <div className='flex items-center gap-4 border-b pb-5'>
                    <CustomAvatar color='primary' skin='light' variant='rounded' size={44}>
                        <i className='tabler-lock-access text-[28px]' />
                    </CustomAvatar>
                    <div className='flex flex-col'>
                        <Typography variant='h5' className='font-bold' color="text.primary">
                            {editedRole ? t('edit_society_role') : t('add_society_role')}
                        </Typography>
                        <Typography variant='body2' className='text-slate-500'>
                            {t('manage_role_information')}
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
                                        label={t('arabic_name')}
                                        placeholder={t('arabic_name')}
                                        error={!!errors.name_ar}
                                        helperText={errors.name_ar?.message}
                                    />
                                )}
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <Controller
                                name='description'
                                control={control}
                                render={({ field }) => (
                                    <CustomTextField
                                        {...field}
                                        fullWidth
                                        multiline
                                        rows={2}
                                        label={t('description')}
                                        placeholder={t('description')}
                                        error={!!errors.description}
                                        helperText={errors.description?.message}
                                    />
                                )}
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <div className='overflow-x-auto mt-4'>
                                <table className={tableStyles.table}>
                                    <tbody>
                                        <tr className='border-be'>
                                            <th className='pis-0'>
                                                <Typography color='text.primary' className='font-medium whitespace-nowrap'>
                                                    {t('society_access_permissions')}
                                                </Typography>
                                            </th>
                                            <th className='!text-end pie-0'>
                                                <FormControlLabel
                                                    control={
                                                        <Checkbox
                                                            onChange={handleSelectAll}
                                                            checked={
                                                                selectedPermissions.length === safePermissions.length &&
                                                                safePermissions.length > 0
                                                            }
                                                        />
                                                    }
                                                    label={t('select_all')}
                                                />
                                            </th>
                                        </tr>

                                        {Object.entries(groupedPermissions).map(([group, items], idx) => (
                                            <tr key={idx} className='border-be'>
                                                <td className='pis-0'>
                                                    <Typography className='font-medium capitalize'>
                                                        {formatGroupName(group)}
                                                    </Typography>
                                                </td>
                                                <td className='!text-end pie-0'>
                                                    <FormGroup row className='justify-end'>
                                                        {items.map(perm => (
                                                            <FormControlLabel
                                                                key={perm.name}
                                                                control={
                                                                    <Checkbox
                                                                        checked={selectedPermissions.includes(perm.name)}
                                                                        onChange={() => togglePermission(perm.name)}
                                                                    />
                                                                }
                                                                label={isArabic ? perm.name_ar : formatActionName(perm.action)}
                                                            />
                                                        ))}
                                                    </FormGroup>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </Grid>

                        <Grid item xs={12}>
                            <div className='flex items-center flex-row-reverse gap-4 mt-4 border-t pt-4'>
                                <Button
                                    variant='contained'
                                    type='submit'
                                    disabled={isSubmitting}
                                    startIcon={isSubmitting ? <i className='tabler-loader animate-spin' /> : (editedRole ? <i className='tabler-device-floppy' /> : <i className='tabler-plus' />)}
                                >
                                    {isSubmitting ? t('submitting') : (editedRole ? t('update_role') : t('add_role'))}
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
            </CardContent>
        </Card>
    )
}

export default AddSocietyRoleDrawer
