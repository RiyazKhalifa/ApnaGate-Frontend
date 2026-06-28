'use client'

import { useState } from 'react'
import Grid from '@mui/material/Grid2'
import Tab from '@mui/material/Tab'
import TabContext from '@mui/lab/TabContext'
import TabPanel from '@mui/lab/TabPanel'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import CustomTabList from '@core/components/mui/TabList'
import { useTranslation } from 'react-i18next'
import { useLoader } from '@/contexts/LoaderContext'
import SocietyRoleListTable from '../roles/SocietyRoleListTable'
import SocietyUserListTable from '../users/SocietyUserListTable'

const OverViewTab = ({ viewSocietyData }) => {
    const { t } = useTranslation()
    const { setLoading } = useLoader()
    const [activeTab, setActiveTab] = useState('overview')

    const handleChange = (event, value) => {
        setActiveTab(value)
    }

    return (
        <TabContext value={activeTab}>
            <Grid container spacing={6}>
                <Grid size={{ xs: 12 }}>
                    <CustomTabList onChange={handleChange} variant='scrollable' pill='true'>
                        <Tab 
                            label={t('overview')} 
                            icon={<i className='tabler-info-circle' />} 
                            iconPosition='start' 
                            value='overview' 
                        />
                        <Tab 
                            label={t('society_users')} 
                            icon={<i className='tabler-users' />} 
                            iconPosition='start' 
                            value='users' 
                        />
                        <Tab 
                            label={t('society_roles')} 
                            icon={<i className='tabler-lock' />} 
                            iconPosition='start' 
                            value='roles' 
                        />
                    </CustomTabList>
                </Grid>
                <Grid size={{ xs: 12 }}>
                    <TabPanel value='overview' className='p-0'>
                        <Card>
                            <CardContent className='flex flex-col gap-4'>
                                <Typography variant='h5'>{t('welcome_to_society', { name: viewSocietyData?.name })}</Typography>
                                <Typography variant='body1' color='text.secondary'>
                                    {viewSocietyData?.description || t('no_description_provided')}
                                </Typography>
                            </CardContent>
                        </Card>
                    </TabPanel>
                    <TabPanel value='users' className='p-0'>
                        <SocietyUserListTable societyId={viewSocietyData?.id} setLoading={setLoading} />
                    </TabPanel>
                    <TabPanel value='roles' className='p-0'>
                        <SocietyRoleListTable societyId={viewSocietyData?.id} setLoading={setLoading} />
                    </TabPanel>
                </Grid>
            </Grid>
        </TabContext>
    )
}

export default OverViewTab
