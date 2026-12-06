import App from '../components/App';
import { getData } from '../lib/data';

export const revalidate = 30; // refreshes at most every 30s; admin saves refresh it immediately

export default async function Page() {
  return <App data={await getData()} />;
}
