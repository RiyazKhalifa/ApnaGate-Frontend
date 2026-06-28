'use client'

import { Card, CardContent, Typography, Button, Divider } from '@mui/material'
import CustomChip from '@core/components/mui/Chip'
import { useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { defaultLogo } from '@/configs/imageConfig'
import NextImage from '@/components/NextImage'

const SocietyDetails = ({ viewSocietyDetails }) => {
    const { t } = useTranslation()
    const router = useRouter()

    if (!viewSocietyDetails) {
        return <Typography>{t('society_not_found')}</Typography>
    }

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'active':
                return 'success'
            case 'inactive':
                return 'error'
            case 'pending':
                return 'warning'
            case 'suspended':
                return 'secondary'
            default:
                return 'default'
        }
    }

    return (
        <Card>
            <CardContent className='flex flex-col gap-6 p-6'>
                <div className='flex justify-between items-center flex-wrap gap-4'>
                    <Button
                        variant='tonal'
                        color='secondary'
                        startIcon={<i className='tabler-arrow-left' />}
                        onClick={() => router.push('/societies')}
                    >
                        {t('back')}
                    </Button>
                </div>

                <div className='flex flex-col items-center gap-4 border-b pb-5'>
                    <NextImage
                        src={viewSocietyDetails.logo || defaultLogo}
                        alt={viewSocietyDetails.name}
                        width={100}
                        height={100}
                        className='rounded-md object-cover border'
                    />
                    <div className='flex flex-col items-center text-center'>
                        <Typography variant='h5' className='font-semibold'>{viewSocietyDetails.name}</Typography>
                        <Typography variant='body2' className='text-slate-500 mb-2'>{viewSocietyDetails.name_ar}</Typography>
                        <CustomChip
                            round='true'
                            label={viewSocietyDetails.status || 'Pending'}
                            color={getStatusColor(viewSocietyDetails.status)}
                            variant='tonal'
                            className='capitalize'
                        />
                    </div>
                </div>

                <div className='flex flex-col gap-4'>
                    <Typography variant='h6' className='font-semibold'>{t('society_details')}</Typography>
                    
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                        <div className='flex flex-col gap-1'>
                            <Typography variant='caption' className='text-slate-400'>{t('registration_no')}</Typography>
                            <Typography className='font-medium'>{viewSocietyDetails.registration_no || 'N/A'}</Typography>
                        </div>

                        <div className='flex flex-col gap-1'>
                            <Typography variant='caption' className='text-slate-400'>{t('email')}</Typography>
                            <Typography className='font-medium'>{viewSocietyDetails.email || 'N/A'}</Typography>
                        </div>

                        <div className='flex flex-col gap-1'>
                            <Typography variant='caption' className='text-slate-400'>{t('phone')}</Typography>
                            <Typography className='font-medium'>{viewSocietyDetails.phone || 'N/A'}</Typography>
                        </div>

                        <div className='flex flex-col gap-1'>
                            <Typography variant='caption' className='text-slate-400'>{t('city')}</Typography>
                            <Typography className='font-medium'>{viewSocietyDetails.city || 'N/A'}</Typography>
                        </div>

                        <div className='flex flex-col gap-1'>
                            <Typography variant='caption' className='text-slate-400'>{t('district')}</Typography>
                            <Typography className='font-medium'>{viewSocietyDetails.district || 'N/A'}</Typography>
                        </div>

                        <div className='flex flex-col gap-1'>
                            <Typography variant='caption' className='text-slate-400'>{t('state')}</Typography>
                            <Typography className='font-medium'>{viewSocietyDetails.state || 'N/A'}</Typography>
                        </div>

                        <div className='flex flex-col gap-1'>
                            <Typography variant='caption' className='text-slate-400'>{t('country')}</Typography>
                            <Typography className='font-medium'>{viewSocietyDetails.country || 'N/A'}</Typography>
                        </div>

                        <div className='flex flex-col gap-1'>
                            <Typography variant='caption' className='text-slate-400'>{t('zipcode')}</Typography>
                            <Typography className='font-medium'>{viewSocietyDetails.zipcode || 'N/A'}</Typography>
                        </div>

                        <div className='flex flex-col gap-1'>
                            <Typography variant='caption' className='text-slate-400'>{t('created_at')}</Typography>
                            <Typography className='font-medium'>
                                {new Date(viewSocietyDetails.created_at).toLocaleDateString('en-GB', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric'
                                })}
                            </Typography>
                        </div>
                    </div>

                    <Divider />

                    <div className='flex flex-col gap-1'>
                        <Typography variant='caption' className='text-slate-400'>{t('address')}</Typography>
                        <Typography className='font-medium'>{viewSocietyDetails.address || 'N/A'}</Typography>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

export default SocietyDetails
