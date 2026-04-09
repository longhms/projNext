'use client';

import { useAuth } from '@/hooks/useAuth';
import { apiClient } from '@/lib/api/client';
import { FormEvent, Fragment, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

type SortOrder = 'ASC' | 'DESC';

interface EmployeeListItem {
  employeeId: number;
  employeeName: string;
  employeeBirthDate: string | null;
  departmentName: string | null;
  employeeEmail: string | null;
  employeeTelephone: string | null;
  certificationName: string | null;
  endDate: string | null;
  score: number | null;
}

interface EmployeeListApiResponse {
  code: string;
  totalRecords?: number;
  employees?: EmployeeListItem[];
  message?: {
    code?: string;
    params?: string[];
  };
}

const DEFAULT_LIMIT = 5;
const DEFAULT_SORTS = {
  ordEmployeeName: 'ASC' as SortOrder,
  ordCertificationName: 'ASC' as SortOrder,
  ordEndDate: 'ASC' as SortOrder,
};

export default function EmployeeListPage() {
  useAuth();
  const router = useRouter();
  const [employeeName, setEmployeeName] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [employees, setEmployees] = useState<EmployeeListItem[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchEmployees = async () => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const params = new URLSearchParams({
        ord_employee_name: DEFAULT_SORTS.ordEmployeeName,
        ord_certification_name: DEFAULT_SORTS.ordCertificationName,
        ord_end_date: DEFAULT_SORTS.ordEndDate,
        offset: '0',
        limit: String(DEFAULT_LIMIT),
      });

      if (employeeName.trim()) {
        params.set('employee_name', employeeName.trim());
      }

      if (departmentId) {
        params.set('department_id', departmentId);
      }

      const response = await apiClient.get<EmployeeListApiResponse>(`/employee?${params.toString()}`);
      const data = response.data;

      if (data.code !== '200') {
        throw new Error(data.message?.code || 'Failed to fetch employee list');
      }

      setEmployees(data.employees ?? []);
      setTotalRecords(data.totalRecords ?? 0);
    } catch (error) {
      setEmployees([]);
      setTotalRecords(0);
      setErrorMessage(error instanceof Error ? error.message : 'Failed to fetch employee list');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void fetchEmployees();
    // Initial load uses blank filters and default sort orders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await fetchEmployees();
  };

  const renderBody = () => {
    if (isLoading) {
      return <div className="p-3">Loading...</div>;
    }

    if (errorMessage) {
      return <div className="p-3 text-danger">{errorMessage}</div>;
    }

    if (employees.length === 0) {
      return <div className="p-3">No employees found.</div>;
    }

    return (
      <div className="css-grid-table-body">
        {employees.map((employee, index) => (
          <Fragment
            key={`${employee.employeeId}-${employee.certificationName ?? 'none'}-${employee.endDate ?? 'none'}-${index}`}
          >
            <div className="bor-l-none text-center">
              <Link href="/employees/detail">{employee.employeeId}</Link>
            </div>
            <div>{employee.employeeName || ''}</div>
            <div>{employee.employeeBirthDate || ''}</div>
            <div>{employee.departmentName || ''}</div>
            <div>{employee.employeeEmail || ''}</div>
            <div>{employee.employeeTelephone || ''}</div>
            <div>{employee.certificationName || ''}</div>
            <div>{employee.endDate || ''}</div>
            <div>{employee.score ?? ''}</div>
          </Fragment>
        ))}
      </div>
    );
  };

  return (
    <>
      <div className="search-memb">
        <h1 className="title">Search employees. If all conditions are blank, all employees are shown.</h1>
        <form className="c-form" onSubmit={handleSearch}>
          <ul className="d-flex">
            <li className="form-group row">
              <label className="col-form-label">Name:</label>
              <div className="col-sm">
                <input
                  type="text"
                  value={employeeName}
                  onChange={(event) => setEmployeeName(event.target.value)}
                />
              </div>
            </li>
            <li className="form-group row">
              <label className="col-form-label">Department:</label>
              <div className="col-sm">
                <select
                  value={departmentId}
                  onChange={(event) => setDepartmentId(event.target.value)}
                >
                  <option value="">All</option>
                </select>
              </div>
            </li>
            <li className="form-group row">
              <div className="btn-group">
                <button type="submit" className="btn btn-primary btn-sm" disabled={isLoading}>
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => router.push('/employees/edit')}
                  className="btn btn-secondary btn-sm"
                >
                  Add new
                </button>
              </div>
            </li>
          </ul>
        </form>
      </div>
      <div className="row row-table">
        <div className="css-grid-table box-shadow">
          <div className="css-grid-table-header">
            <div>ID</div>
            <div>Name ASC</div>
            <div>Birth date</div>
            <div>Department</div>
            <div>Email</div>
            <div>Telephone</div>
            <div>Certification ASC</div>
            <div>End date ASC</div>
            <div>Score</div>
          </div>
          {renderBody()}
          <div className="pagin">
            <span className="btn btn-sm btn-falcon-default">Total: {totalRecords}</span>
          </div>
        </div>
      </div>
    </>
  );
}
