package PersonalCPI.PersonalCPI.service;

import PersonalCPI.PersonalCPI.model.Category;
import PersonalCPI.PersonalCPI.repository.CategoryRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoryService {
   private final CategoryRepository categoryRepository;
   
   public CategoryService(CategoryRepository categoryRepository) {
      this.categoryRepository = categoryRepository;
   }

   public List<Category> getAllCategories() {
      return categoryRepository.findAll();
   }
}