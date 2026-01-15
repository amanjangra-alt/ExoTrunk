import axios from 'axios';

export const exophonesService = {
    getExophones: async () => {
        return await axios.get('/api/exophones');
    },
};
