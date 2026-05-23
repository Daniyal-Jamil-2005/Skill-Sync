import { docClient, GetCommand } from './dynamodb-client.mjs';

async function getIndustryTemplate(industry) {
  const command = new GetCommand({
    TableName: 'skillsync-industry-templates',
    Key: { industry }
  });
  
  const result = await docClient.send(command);
  return result.Item || null;
}

function findSkillCategory(template, skillName) {
  if (!template || !template.skill_categories) {
    return 'Custom';
  }
  
  for (const category of template.skill_categories) {
    if (category.skills && category.skills.includes(skillName)) {
      return category.category_name;
    }
  }
  
  return 'Custom';
}

function isInTaxonomy(template, skillName) {
  if (!template || !template.skill_categories) {
    return false;
  }
  
  return template.skill_categories.some(cat => 
    cat.skills && cat.skills.includes(skillName)
  );
}

function findDepartmentInTemplate(template, departmentName) {
  if (!template || !template.department_groups) {
    return null;
  }
  
  for (const group of template.department_groups) {
    for (const dept of group.departments) {
      if (dept.name === departmentName) {
        return {
          group_name: group.group_name,
          skill_categories: dept.skill_categories || []
        };
      }
    }
  }
  
  return null;
}

export {
  getIndustryTemplate,
  findSkillCategory,
  isInTaxonomy,
  findDepartmentInTemplate
};
