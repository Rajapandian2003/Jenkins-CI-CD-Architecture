import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App.jsx';

describe('App', () => {
  it('renders the SecureReact DevSecOps architecture and 3 AWS EC2 servers', () => {
    render(<App />);

    expect(screen.getByText('SecureReact DevSecOps Architecture on AWS EC2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'EC2 1 DevSecOps Server' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'EC2 2 Production Server' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'EC2 3 Security Testing Server' })).toBeInTheDocument();
    expect(screen.getByText('Region: ap-south-1')).toBeInTheDocument();
  });

  it('switches to Security Gates & Prod view and displays demo scenarios and blue/green flow', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('tab', { name: /Security Gates, Demos & Prod/i }));

    expect(screen.getByText(/6 Practical End-to-End Demonstration Scenarios/i)).toBeInTheDocument();
    expect(screen.getByText(/Blue \/ Green Deployment & Rollback Strategy/i)).toBeInTheDocument();
    expect(screen.getByText(/5 Critical Production Corrections/i)).toBeInTheDocument();
  });

  it('switches to Implementation Guide (Steps 1–35) and navigates phases', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('tab', { name: /Implementation Guide/i }));

    expect(
      screen.getByText(/End-to-End Manual Implementation Guide \(Steps 1–35\)/i)
    ).toBeInTheDocument();
    expect(screen.getByText('Create the DevSecOps EC2 Instance')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /SonarQube & Nexus/i }));
    expect(
      screen.getByText('Configure Linux Kernel Parameters for SonarQube')
    ).toBeInTheDocument();
  });

  it('switches to Tech Stack, Roadmap & Docs and filters stack categories', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('tab', { name: /Tech Stack, Roadmap & Docs/i }));

    expect(screen.getByText('12-Phase Implementation Roadmap')).toBeInTheDocument();
    expect(screen.getByText('Official Documentation References')).toBeInTheDocument();

    const securityTab = screen.getByRole('tab', { name: 'Security' });
    fireEvent.click(securityTab);
    expect(securityTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Container and filesystem vulnerability scanning')).toBeInTheDocument();
  });
});
