import SocietyDetails from './SocietyDetails'
import Grid from '@mui/material/Grid2'

const SocietyOverview = ({ viewSocietyData }) => {
    return (
        <Grid container spacing={6}>
            <Grid size={{ xs: 12 }}>
                <SocietyDetails
                    viewSocietyDetails={viewSocietyData}
                />
            </Grid>
        </Grid>
    )
}

export default SocietyOverview
