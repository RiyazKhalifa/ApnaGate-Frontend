import Grid from '@mui/material/Grid2'
import SocietyOverview from '@views/apps/society/view'
import OverViewTab from '@views/apps/society/view/right'
import { viewSocietyData } from '@/app/server/actions/society'
import Can from '@/libs/can'
import { translateMetadata } from '@/utils/metadata';

export const generateMetadata = () => translateMetadata('society');

const SocietyViewApp = async ({ params }) => {
    const { id } = await params
    const res = await viewSocietyData(id)

    return (
        <Can permission='society.view' showUnauthorized={true}>
            <Grid container spacing={6}>
                <Grid size={{ xs: 12, lg: 4, md: 5 }}>
                    <SocietyOverview viewSocietyData={res?.data} />
                </Grid>
                <Grid size={{ xs: 12, lg: 8, md: 7 }}>
                    <OverViewTab viewSocietyData={res?.data} />
                </Grid>
            </Grid>
        </Can>
    )
}

export default SocietyViewApp
