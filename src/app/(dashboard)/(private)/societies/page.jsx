import SocietyList from '@views/apps/society/list'
import { createSociety, viewSocietyData, updateSociety } from '@/app/server/actions/society'
import Can from '@/libs/can'
import { translateMetadata } from '@/utils/metadata';

export const generateMetadata = () => translateMetadata('societies');

const SocietyListApp = async () => {
    return (
        <Can permission='society.list' showUnauthorized={true}>
            <SocietyList
                addSociety={createSociety}
                viewGetSocietyData={viewSocietyData}
                showEditRecords={updateSociety}
            />
        </Can>
    )
}

export default SocietyListApp
