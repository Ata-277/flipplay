<?php

namespace App\Http\Controllers;

use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class UserController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return UserResource::collection(User::withCount('collection')->orderBy('name')->get());
    }

    public function show(User $user): UserResource
    {
        return new UserResource($user->load('collection.studio')->loadCount('collection'));
    }
}
