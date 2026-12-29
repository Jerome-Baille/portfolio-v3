import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, catchError, map, of, shareReplay, tap, throwError } from 'rxjs';
import { Project, ImageFormats } from '../../shared/interfaces/project.interface';
import { environment } from '../../../environments/environment';
import { TranslateService } from '@ngx-translate/core';


// Interface for the new Asset model from the backend (with formats JSON)
interface Asset {
  id: number;
  projectId: string;
  type: string;
  name: string;
  order: number;
  formats: {
    png?: string;
    avif?: string;
    webp?: string;
  };
  // optional thumbnail object (new DB field)
  thumbnail?: {
    png?: string;
    avif?: string;
    webp?: string;
  } | null;
  alt: string | null;
  backgroundColor?: string | null;
  createdAt: string;
  updatedAt: string;
}

// Interface for the standardized API response
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    pagination?: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNextPage: boolean;
      hasPrevPage: boolean;
    };
  };
}

// Interface for the ProjectResponse from the backend
interface ProjectResponse extends Omit<Project, 'featured' | 'logo' | 'screenshot' | 'mockups'> {
  featured: number; // 0 or 1 in the backend
  Assets: Asset[];
  createdAt?: string;
  updatedAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class DataService {
  private http = inject(HttpClient);
  private translate = inject(TranslateService);

  private readonly projectsSubject = new BehaviorSubject<Project[]>([]);
  
  // Expose the observables
  readonly projects$ = this.projectsSubject.asObservable();
  
  // Track if data is loaded
  private projectsLoaded = false;

  // Language of the cached projects
  private cacheLanguage: string | undefined;

  // Base URL for images (served from backend)
  private readonly imageBaseUrl = environment.portfolioURL.replace('/api', '');

  // Get the language query param (only 'fr' if French, otherwise undefined)
  private getLanguageParam(): string | undefined {
    const currentLang = this.translate.getCurrentLang() || this.translate.getFallbackLang();
    return currentLang === 'fr' ? 'fr' : undefined;
  }

  // The texts depend on the language: forget the projects loaded in another one
  private checkCacheLanguage(): void {
    const language = this.getLanguageParam();
    if (language === this.cacheLanguage) return;

    this.cacheLanguage = language;
    this.projectsLoaded = false;
    this.currentRequest = null;
    this.projectsSubject.next([]);
  }

  // Process project data to match frontend model
  private processProjectData(project: ProjectResponse): Project {
    // Convert backend's 0/1 featured to boolean
    const featured = project.featured === 1;
    
    // Helper function to prepend the backend URL to image paths
    const prependBaseUrl = (path: string | undefined): string => {
      if (!path) return '';
      // If it's already an absolute URL, return as is
      if (path.startsWith('http://') || path.startsWith('https://')) {
        return path;
      }
      return `${this.imageBaseUrl}${path}`;
    };
    
    // Helper function to create an ImageFormats object from a single asset (new format)
    const assetToImageFormats = (asset: Asset | undefined): ImageFormats => {
      if (!asset) {
        return { png: '', avif: '', webp: '' };
      }
      return {
        png: prependBaseUrl(asset.formats.png),
        avif: prependBaseUrl(asset.formats.avif),
        webp: prependBaseUrl(asset.formats.webp),
        backgroundColor: asset.backgroundColor || undefined
      };
    };

    // Prefer thumbnail fields when available, otherwise fall back to formats
    const assetToThumbnailFormats = (asset: Asset | undefined): ImageFormats => {
      if (!asset) return { png: '', avif: '', webp: '' };

      // thumbnail may come from the backend as a JSON string (sqlite TEXT column),
      // so normalize it into an object when possible.
      let thumbSource: unknown = asset.thumbnail;
      if (typeof thumbSource === 'string' && thumbSource.trim().length > 0) {
        try {
          thumbSource = JSON.parse(thumbSource);
        } catch {
          // if parsing fails, fall back to formats
          thumbSource = null;
        }
      }

      const thumb = thumbSource && typeof thumbSource === 'object' && Object.keys(thumbSource).length > 0
        ? (thumbSource as { png?: string; avif?: string; webp?: string })
        : asset.formats;

      return {
        png: prependBaseUrl(thumb?.png),
        avif: prependBaseUrl(thumb?.avif),
        webp: prependBaseUrl(thumb?.webp),
        backgroundColor: asset.backgroundColor || undefined
      };
    };
    
    // Get assets by type (new format: one asset per image with all formats)
    const logoAsset = project.Assets?.find((asset: Asset) => asset.type === 'logo');
    const screenshotAsset = project.Assets?.find((asset: Asset) => asset.type === 'screenshot');
    
    // Get mockups sorted by order
    const mockupAssets = project.Assets
      ?.filter((asset: Asset) => asset.type === 'mockup')
      .sort((a, b) => a.order - b.order) || [];
    
    // Convert mockup assets to ImageFormats array
    const mockups = mockupAssets.map(asset => assetToImageFormats(asset));

    // Create thumbnails array: prefer explicit thumbnail-type assets first, otherwise use mockup asset thumbnails
    const thumbnailAssets = project.Assets
      ?.filter((asset: Asset) => asset.type === 'thumbnail')
      .sort((a: Asset, b: Asset) => (a.order ?? 0) - (b.order ?? 0)) || [];

    let thumbnails: ImageFormats[] = [];
    if (thumbnailAssets.length > 0) {
      thumbnails = thumbnailAssets.map(a => assetToImageFormats(a));
    } else {
      thumbnails = mockupAssets.map(a => assetToThumbnailFormats(a));
    }

    // Return the transformed project
    return {
      ...project,
      featured,
      logo: assetToImageFormats(logoAsset),
      screenshot: assetToImageFormats(screenshotAsset),
      mockups,
      thumbnails,
      // Make sure github is properly structured even if it's empty/null
      github: project.github || { frontend: '', backend: '', extension: '' }
    };
  }

  // To store the ongoing request for concurrent calls
  private currentRequest: Observable<Project[]> | null = null;

  // Load projects from the backend. Optionally filter via `filters` to
  // allow server-side filtering (e.g. featured=true). When filters are
  // provided we always fetch a fresh list from the backend and do not use
  // the cached `projectsSubject` data.
  loadProjects(forceRefresh = false, filters?: Record<string, string | number | boolean | (string | number | boolean)[]>): Observable<Project[]> {
    this.checkCacheLanguage();

    // If we have already loaded projects and aren't forcing a refresh, return cached data
    if (this.projectsLoaded && !forceRefresh) {
      return of(this.projectsSubject.getValue());
    }

    // If there are no filters and there's already a request in progress, return it
    if ((!filters || Object.keys(filters).length === 0) && this.currentRequest) {
      return this.currentRequest;
    }

    // Create a new request and store it
    // Note: Using limit=100 to get all projects in one request (adjust if you have more)
    const language = this.getLanguageParam();
    // Build query string with optional filters
    const buildQueryString = (params?: Record<string, string | number | boolean | (string | number | boolean)[]>) => {
      const parts: string[] = [];
      if (params) {
        Object.entries(params).forEach(([k, v]) => {
          if (v === undefined || v === null) return;
          if (Array.isArray(v)) {
            v.forEach(item => parts.push(`${encodeURIComponent(k)}=${encodeURIComponent(String(item))}`));
          } else if (typeof v === 'boolean') {
            parts.push(`${encodeURIComponent(k)}=${v ? 'true' : 'false'}`);
          } else {
            parts.push(`${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`);
          }
        });
      }
      return parts.length ? `&${parts.join('&')}` : '';
    };

    const filterQuery = buildQueryString(filters);
    const url = language
      ? `${environment.projectURL}?limit=100&language=${language}${filterQuery}`
      : `${environment.projectURL}?limit=100${filterQuery}`;
    const request$ = this.http.get<ApiResponse<ProjectResponse[]>>(url).pipe(
      map(response => {
        // Handle the new standardized API response format
        const projects = response.data || [];
        return projects.map(project => this.processProjectData(project));
      }),
      tap(processedProjects => {
        // Only update the shared cache when there are no filters (we fetched the full list)
        // and when the language did not change in the meantime
        if ((!filters || Object.keys(filters).length === 0) && language === this.cacheLanguage) {
          this.projectsSubject.next(processedProjects);
          this.projectsLoaded = true;
          // Clear the current request after completion
          this.currentRequest = null;
        }
      }),
      shareReplay(1),
      catchError(error => {
        console.error('Error fetching projects:', error);
        // Clear the current request on error
        if (!filters || Object.keys(filters).length === 0) {
          this.currentRequest = null;
        }
        return of([]);
      })
    );

    // If no filters, store the request so concurrent calls reuse it. Otherwise return the request$ directly.
    if (!filters || Object.keys(filters).length === 0) {
      this.currentRequest = request$;
      return this.currentRequest;
    }

    return request$;
  }

  // Method to get a project by ID
  getProjectById(id: string): Observable<Project> {
    this.checkCacheLanguage();

    // Check if we already have the project locally
    const projects = this.projectsSubject.getValue();
    const cachedProject = projects.find(p => p.id === id);
    
    if (cachedProject) {
      return of(cachedProject);
    }
    
    // If not in cache, fetch from backend
    const language = this.getLanguageParam();
    const url = language 
      ? `${environment.projectURL}/${id}?language=${language}`
      : `${environment.projectURL}/${id}`;
    return this.http.get<ApiResponse<ProjectResponse>>(url).pipe(
      map(response => this.processProjectData(response.data)),
      catchError(error => {
        console.error(`Error fetching project with ID ${id}:`, error);
        // Unknown project: empty result. Other failures (network, server) are left to the caller
        if (error.status === 404) return of({} as Project);
        return throwError(() => error);
      })
    );
  }
  // Method to get filtered projects
  getFilteredProjects(filters: Record<string, Project[keyof Project]>, forceRefresh = false): Observable<Project[]> {
    // First ensure projects are loaded (pass filters to the server so filtering happens there)
    return this.loadProjects(forceRefresh, filters as Record<string, string | number | boolean | (string | number | boolean)[]>).pipe(
      map(projects => {
        let filteredProjects = [...projects];

        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            filteredProjects = filteredProjects.filter(project => {
              // Check if the key exists in the project
              if (!(key in project)) {
                return true; // Skip filtering if the key doesn't exist
              }

              const projectValue = project[key as keyof Project];

              // Handle array values (like tags)
              if (Array.isArray(projectValue) && typeof value === 'string') {
                return (projectValue as string[]).includes(value);
              }

              // Handle non-array values
              return projectValue === value;
            });
          }
        });

        return filteredProjects;
      })
    );
  }
  // Method to get unique tags
  getAllTags(forceRefresh = false): Observable<string[]> {
    return this.loadProjects(forceRefresh).pipe(
      map(projects => {
        const tags = new Set<string>();
        projects.forEach(project => {
          project.tags.forEach(tag => tags.add(tag));
        });
        return Array.from(tags);
      })
    );
  }  // Method to get projects sorted by date
  getProjectsSortedByDate(forceRefresh = false): Observable<Project[]> {
    return this.loadProjects(forceRefresh).pipe(
      map(projects => [...projects].sort((a, b) => b.date - a.date))
    );
  }
}
