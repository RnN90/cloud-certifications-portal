export interface Certification {
  readonly name: string;
  /** File name inside public/badges. */
  readonly badge: string;
}

export interface VendorGroup {
  readonly vendor: string;
  readonly certs: readonly Certification[];
}

// Display order is intentional: vendors and certifications render exactly as listed.
export const catalog: readonly VendorGroup[] = [
  {
    vendor: "Microsoft Certified",
    certs: [
      {
        name: "Azure Solutions Architect Expert",
        badge: "microsoft-azure-solutions-architect-expert.png",
      },
      {
        name: "Azure Administrator Associate",
        badge: "microsoft-azure-administrator-associate.png",
      },
      { name: "Azure Developer Associate", badge: "microsoft-azure-developer-associate.png" },
      { name: "Azure AI Fundamentals", badge: "microsoft-azure-ai-fundamentals.png" },
      { name: "Azure Data Fundamentals", badge: "microsoft-azure-data-fundamentals.png" },
      {
        name: "Azure Network Engineer Associate",
        badge: "microsoft-azure-network-engineer-associate.png",
      },
      {
        name: "Azure Security Engineer Associate",
        badge: "microsoft-azure-security-engineer-associate.png",
      },
      {
        name: "Azure Virtual Desktop Specialty",
        badge: "microsoft-azure-virtual-desktop-specialty.png",
      },
      { name: "Azure Fundamentals", badge: "microsoft-azure-fundamentals.png" },
      {
        name: "Cloud and AI Security Engineer Associate",
        badge: "microsoft-cloud-and-ai-security-engineer-associate.png",
      },
      {
        name: "Cybersecurity Architect Expert",
        badge: "microsoft-cybersecurity-architect-expert.png",
      },
      { name: "DevOps Engineer Expert", badge: "microsoft-devops-engineer-expert.png" },
      {
        name: "Identity and Access Administrator Associate",
        badge: "microsoft-identity-and-access-administrator-associate.png",
      },
      {
        name: "Information Protection Administrator Associate",
        badge: "microsoft-information-protection-administrator-associate.png",
      },
      {
        name: "Information Security Administrator Associate",
        badge: "microsoft-information-security-administrator-associate.png",
      },
      {
        name: "Microsoft 365 Administrator Expert",
        badge: "microsoft-365-administrator-expert.png",
      },
      {
        name: "Microsoft 365 Security Administrator Associate",
        badge: "microsoft-365-security-administrator-associate.png",
      },
      { name: "Microsoft 365 Fundamentals", badge: "microsoft-365-fundamentals.png" },
      { name: "MCT: Microsoft Certified Trainer", badge: "microsoft-mct-certified-trainer.webp" },
      { name: "MCSA: Windows Server 2012", badge: "microsoft-mcsa-windows-server-2012.png" },
      { name: "MCSA: Windows Server 2016", badge: "microsoft-mcsa-windows-server-2016.png" },
      {
        name: "Security Operations Analyst Associate",
        badge: "microsoft-security-operations-analyst-associate.png",
      },
      {
        name: "Teams Administrator Associate",
        badge: "microsoft-teams-administrator-associate.png",
      },
      {
        name: "Windows Server Hybrid Administrator Associate",
        badge: "microsoft-windows-server-hybrid-administrator-associate.png",
      },
    ],
  },
  {
    vendor: "AWS Certified",
    certs: [
      { name: "Advanced Networking – Specialty", badge: "aws-advanced-networking-specialty.png" },
      { name: "AI Practitioner", badge: "aws-ai-practitioner.png" },
      { name: "Cloud Practitioner", badge: "aws-cloud-practitioner.png" },
      { name: "Data Engineer – Associate", badge: "aws-data-engineer-associate.png" },
      { name: "Developer – Associate", badge: "aws-developer-associate.png" },
      { name: "DevOps Engineer – Professional", badge: "aws-devops-engineer-professional.png" },
      {
        name: "Generative AI Developer – Professional",
        badge: "aws-generative-ai-developer-professional.png",
      },
      {
        name: "Machine Learning Engineer – Associate",
        badge: "aws-machine-learning-engineer-associate.png",
      },
      { name: "Security – Specialty", badge: "aws-security-specialty.png" },
      { name: "CloudOps Engineer – Associate", badge: "aws-cloudops-engineer-associate.png" },
      { name: "Solutions Architect – Associate", badge: "aws-solutions-architect-associate.png" },
    ],
  },
  {
    vendor: "OCI Certified",
    certs: [
      { name: "Architect Associate", badge: "oci-architect-associate.png" },
      { name: "DevOps Professional", badge: "oci-devops-professional.png" },
      { name: "Foundations Associate", badge: "oci-foundations-associate.png" },
      { name: "Multicloud Architect Associate", badge: "oci-multicloud-architect-associate.png" },
    ],
  },
  {
    vendor: "GCP Certified",
    certs: [{ name: "Associate Cloud Engineer", badge: "gcp-associate-cloud-engineer.png" }],
  },
];
