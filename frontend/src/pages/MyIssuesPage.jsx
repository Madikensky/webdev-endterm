import { listMyIssues } from '../api/issues';
import IssueList from '../components/IssueList';

export default function MyIssuesPage() {
  return (
    <>
      <div className="page-head"><h1>My issues</h1></div>
      <IssueList fetcher={listMyIssues} withScope showSite />
    </>
  );
}
